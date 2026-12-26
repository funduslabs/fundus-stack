import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { GATEWAY_NAME } from "../../../constants/GATEWAY_NAME.ts";
import { operatorIssuerOf } from "../../../services/operatorIssuerOf.ts";
import { SERVICE_JWT_SECONDS } from "../../../constants/SERVICE_JWT_SECONDS.ts";
import { serviceJwtSecondsOf } from "../../../services/serviceJwtSecondsOf.ts";
import { signServiceJwt } from "../../../services/signServiceJwt.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { ITenant } from "../../../interfaces/ITenant.ts";
import { gatewayRouteAudienceOf } from "../../../services/gatewayRouteAudienceOf.ts";
import type { IExchangeGatewayCredentialArgs } from "../interfaces/IExchangeGatewayCredentialArgs.ts";
import type { IPrincipal } from "../../../interfaces/IPrincipal.ts";
import type { IUserPrincipal } from "../../../interfaces/IUserPrincipal.ts";
import type { IServiceToken } from "../interfaces/IServiceToken.ts";
import type { ITokenExchangeRequest } from "../interfaces/ITokenExchangeRequest.ts";
import { authenticateServiceAccountToken } from "./authenticateServiceAccountToken.ts";
import { assertGatewayReceiver } from "./assertGatewayReceiver.ts";
import { authenticateSession } from "./authenticateSession.ts";
import { invalidClientError } from "./invalidClientError.ts";
import { invalidSubjectTokenError } from "./invalidSubjectTokenError.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { readClientAuthentication } from "./readClientAuthentication.ts";
import { servesOperators } from "./servesOperators.ts";
import { isOperatorAudience } from "./isOperatorAudience.ts";
/** The `subject_token_type` of a session ID, which only the gateway presents. */
const SESSION_ID_TOKEN_TYPE = "urn:fundus:params:oauth:token-type:session_id";
/** Prefix of the access tokens of service accounts. */
const SERVICE_ACCOUNT_TOKEN_PREFIX = "fcat_";
/** Prefix of the OAuth access tokens of users. */
const OAUTH_ACCESS_TOKEN_PREFIX = "foat_";
/** The `client_id` of a JWT for a browser session. */
const SESSION_CLIENT_ID = "platform";

/**
 * The token exchange of `service-gateway` (policy § 9.2 (6), § 9.5 (2)): the
 * gateway names itself as `client_id` and authenticates with the client
 * certificate of its mutual TLS connection alone (`tls_client_auth`,
 * RFC 8705): a certificate of the internal authority with the common name
 * `service-gateway`, and no secret or assertion (`invalid_client`
 * otherwise). It presents the session ID of a user on the tenant host
 * (`urn:fundus:params:oauth:token-type:session_id`) or the access token of a
 * service account for the receiver (`…:access_token`, `fcat_…`). A session
 * or token that authenticates nobody here is `invalid_grant`, a receiver that
 * is neither the platform nor a service the tenant enabled `invalid_target`.
 * A receiver `<slug>/<target>` is a gateway route of the tenant that is
 * switched on (policy § 9.6 (2)); a credential for the service `<slug>` also counts for its routes.
 * The JWT has the principal as `sub`, the tenant of the host, the receiver as
 * `aud`, no `act`, and is valid 60 seconds. On the operator address the
 * gateway exchanges the session of an operator (`exchangeOperatorSession`).
 * The credential is never logged.
 *
 * @param context - The request of the gateway.
 * @param input - The form body, the peer of the connection and the authentication of OAuth access tokens.
 * @returns The JWT, or why it is refused.
 */
export async function exchangeGatewayCredential(
  context: IRequestContext,
  input: IExchangeGatewayCredentialArgs,
): Promise<IResult<IServiceToken, IRequestError>> {
  const { body } = input;
  const presented = readClientAuthentication(context, body);
  if (!presented.isOk) return presented;
  if (presented.value?.method !== "none" || input.peerName !== GATEWAY_NAME) return err(invalidClientError());
  const tenant = context.tenant;
  if (tenant === undefined) return exchangeOperatorSession(context, body);
  const principal = await tenantPrincipalOf(context, input, tenant);
  if (!principal.isOk) return principal;
  const receiver = await assertGatewayReceiver(context, { tenantId: tenant.id, audience: body.audience });
  if (!receiver.isOk) return receiver;
  context.identifyCaller({ sub: principal.value.id, tenantId: tenant.id });
  const lifetimeSeconds = serviceJwtSecondsOf(tenant);
  const signed = await signServiceJwt({
    lifetimeSeconds,
    issuer: tenantIssuerOf(tenant),
    audience: body.audience,
    subject: principal.value.id,
    tenantId: tenant.id,
    clientId: clientIdOf(principal.value),
  });
  return signed.isOk ? ok(serviceTokenOf(signed.value.token, lifetimeSeconds)) : signed;
}

/**
 * The exchange of an operator session on the operator address: the JWT of
 * the operator (policy § 9.6 (1)) for the platform or a service of the
 * operator address (`isOperatorAudience`: `aud` its slug), with the operator
 * address as `iss` and no `tenantId`. Anywhere else, and for any other
 * credential, `invalid_grant`; for another receiver `invalid_target`.
 */
async function exchangeOperatorSession(
  context: IRequestContext,
  body: ITokenExchangeRequest,
): Promise<IResult<IServiceToken, IRequestError>> {
  const issuer = operatorIssuerOf();
  if (
    !servesOperators(context) ||
    issuer === undefined ||
    body.subject_token_type !== SESSION_ID_TOKEN_TYPE
  ) {
    return err(invalidSubjectTokenError());
  }
  const principal = await authenticateSession(context, {
    realm: { kind: "operator" },
    token: body.subject_token,
  });
  if (!principal.isOk) return principal;
  if (principal.value?.type !== "operator") return err(invalidSubjectTokenError());
  if (!isOperatorAudience(body.audience)) {
    return err(oauthError("invalid_target", "audience is not a service the caller may reach."));
  }
  context.identifyCaller({ sub: principal.value.id });
  const signed = await signServiceJwt({
    issuer,
    audience: body.audience,
    subject: principal.value.id,
    clientId: SESSION_CLIENT_ID,
  });
  return signed.isOk ? ok(serviceTokenOf(signed.value.token, SERVICE_JWT_SECONDS)) : signed;
}

/** The answer of the token endpoint with a JWT. */
function serviceTokenOf(token: string, lifetimeSeconds: number): IServiceToken {
  return {
    access_token: token,
    issued_token_type: "urn:ietf:params:oauth:token-type:access_token",
    token_type: "Bearer",
    expires_in: lifetimeSeconds,
  };
}

/** The principal of the presented credential in the tenant of the host; `invalid_grant` for nobody or an operator. */
async function tenantPrincipalOf(
  context: IRequestContext,
  input: IExchangeGatewayCredentialArgs,
  tenant: ITenant,
): Promise<IResult<Exclude<IPrincipal, { type: "operator" }>, IRequestError>> {
  const principal = await principalOf(context, {
    tenant,
    body: input.body,
    authenticateOAuthAccessToken: input.authenticateOAuthAccessToken,
  });
  if (!principal.isOk) return principal;
  if (principal.value === undefined || principal.value.type === "operator") {
    return err(invalidSubjectTokenError());
  }
  return ok(principal.value);
}

/**
 * The principal of the presented session ID, service account token (issued
 * for the receiver) or OAuth access token (of a grant for the receiver), in
 * the tenant of the host.
 */
async function principalOf(
  context: IRequestContext,
  input: {
    readonly tenant: ITenant;
    readonly body: ITokenExchangeRequest;
    readonly authenticateOAuthAccessToken: IExchangeGatewayCredentialArgs["authenticateOAuthAccessToken"];
  },
): Promise<IResult<IPrincipal | undefined, IRequestError>> {
  const { tenant, body } = input;
  const token = body.subject_token;
  // The routes of a service are reached with a credential for that service.
  const audience = gatewayRouteAudienceOf(body.audience)?.service ?? body.audience;
  if (body.subject_token_type === SESSION_ID_TOKEN_TYPE) {
    return authenticateSession(context, { realm: { kind: "user", tenant }, token });
  }
  if (body.subject_token_type !== "urn:ietf:params:oauth:token-type:access_token") return ok(undefined);
  if (token.startsWith(SERVICE_ACCOUNT_TOKEN_PREFIX)) {
    return ok(await authenticateServiceAccountToken(context, { tenant, token, audience }));
  }
  if (!token.startsWith(OAUTH_ACCESS_TOKEN_PREFIX)) return ok(undefined);
  return ok(grantPrincipalFor(await input.authenticateOAuthAccessToken({ tenant, token }), audience));
}

/** The user of an OAuth access token, if the product of its grant is the audience. */
function grantPrincipalFor(
  principal: IUserPrincipal | undefined,
  audience: string,
): IUserPrincipal | undefined {
  const credential = principal?.credential;
  // An OAuth access token works only for the product of its grant.
  return credential?.type === "oauthAccessToken" && credential.product === audience ? principal : undefined;
}

/** The `client_id` of the JWT: the platform for a browser session, the application of an OAuth grant, else the caller. */
function clientIdOf(principal: Exclude<IPrincipal, { type: "operator" }>): string {
  const { credential } = principal;
  if (credential.type === "session") return SESSION_CLIENT_ID;
  return credential.type === "oauthAccessToken" ? credential.applicationId : principal.id;
}
