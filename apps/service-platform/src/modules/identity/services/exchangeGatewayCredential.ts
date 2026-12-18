import { toHttpError } from "@fundusstack/server";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { GATEWAY_NAME } from "../../../constants/GATEWAY_NAME.ts";
import { operatorIssuerOf } from "../../../services/operatorIssuerOf.ts";
import { findRegisteredProduct } from "../../../services/findRegisteredProduct.ts";
import { SERVICE_JWT_SECONDS } from "../../../constants/SERVICE_JWT_SECONDS.ts";
import { signServiceJwt } from "../../../services/signServiceJwt.ts";
import { tenantIssuerOf } from "../../../services/tenantIssuerOf.ts";
import type { Tenant } from "../../../interfaces/Tenant.ts";
import { lookupCustomerServices } from "../../../services/lookupCustomerServices.ts";
import { isProductEnabled } from "../../../services/isProductEnabled.ts";
import { isCustomerServiceSlug } from "../../../services/isCustomerServiceSlug.ts";
import { gatewayRouteAudienceOf } from "../../../services/gatewayRouteAudienceOf.ts";
import { lookupGatewayRoute } from "../../../services/lookupGatewayRoute.ts";
import type { ExchangeGatewayCredentialInput } from "../interfaces/ExchangeGatewayCredentialInput.ts";
import type { Principal } from "../../../interfaces/Principal.ts";
import type { ServiceToken } from "../interfaces/ServiceToken.ts";
import type { TokenExchangeRequest } from "../interfaces/TokenExchangeRequest.ts";
import { authenticateServiceAccountToken } from "./authenticateServiceAccountToken.ts";
import { authenticateSession } from "./authenticateSession.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { readClientAuthentication } from "./readClientAuthentication.ts";
import { servesOperators } from "./servesOperators.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";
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
 */
export async function exchangeGatewayCredential(
  context: RequestContext,
  input: ExchangeGatewayCredentialInput,
): Promise<ServiceToken> {
  const { body } = input;
  const presented = readClientAuthentication(context, body);
  if (presented?.method !== "none" || input.peerName !== GATEWAY_NAME) {
    throw toHttpError(oauthError("invalid_client", "Client authentication failed."));
  }
  const tenant = context.tenant;
  if (tenant === undefined) return exchangeOperatorSession(context, body);
  const principal = await principalOf(context, {
    tenant,
    body,
    authenticateOAuthAccessToken: input.authenticateOAuthAccessToken,
  });
  if (principal === undefined || principal.type === "operator") throw refusedSubject();
  await assertGatewayReceiver(context, { tenantId: tenant.id, audience: body.audience });
  context.identifyCaller({ sub: principal.id, tenantId: tenant.id });
  const signed = await signServiceJwt(context, {
    issuer: tenantIssuerOf(context, tenant),
    audience: body.audience,
    subject: principal.id,
    tenantId: tenant.id,
    clientId: clientIdOf(principal),
  });
  const jwt = orThrowHttpError(signed);
  return serviceTokenOf(jwt.token);
}

/**
 * The exchange of an operator session on the operator address: the JWT of
 * the operator (policy § 9.6 (1)) for the platform alone, with the operator
 * address as `iss` and no `tenantId`. Anywhere else, and for any other
 * credential, `invalid_grant`; for another receiver `invalid_target`.
 */
async function exchangeOperatorSession(
  context: RequestContext,
  body: TokenExchangeRequest,
): Promise<ServiceToken> {
  const issuer = operatorIssuerOf(context);
  if (
    !servesOperators(context) ||
    issuer === undefined ||
    body.subject_token_type !== SESSION_ID_TOKEN_TYPE
  ) {
    throw refusedSubject();
  }
  const principal = await authenticateSession(context, {
    realm: { kind: "operator" },
    token: body.subject_token,
  });
  if (principal?.type !== "operator") throw refusedSubject();
  if (body.audience !== "platform") {
    throw toHttpError(oauthError("invalid_target", "audience is not a service the caller may reach."));
  }
  context.identifyCaller({ sub: principal.id });
  const signed = await signServiceJwt(context, {
    issuer,
    audience: "platform",
    subject: principal.id,
    clientId: SESSION_CLIENT_ID,
  });
  const jwt = orThrowHttpError(signed);
  return serviceTokenOf(jwt.token);
}

/** The answer of the token endpoint with a JWT. */
function serviceTokenOf(token: string): ServiceToken {
  return {
    access_token: token,
    issued_token_type: "urn:ietf:params:oauth:token-type:access_token",
    token_type: "Bearer",
    expires_in: SERVICE_JWT_SECONDS,
  };
}

/**
 * The principal of the presented session ID, service account token (issued
 * for the receiver) or OAuth access token (of a grant for the receiver), in
 * the tenant of the host.
 */
async function principalOf(
  context: RequestContext,
  input: {
    readonly tenant: Tenant;
    readonly body: TokenExchangeRequest;
    readonly authenticateOAuthAccessToken: ExchangeGatewayCredentialInput["authenticateOAuthAccessToken"];
  },
): Promise<Principal | undefined> {
  const { tenant, body } = input;
  const token = body.subject_token;
  // The routes of a service are reached with a credential for that service.
  const audience = gatewayRouteAudienceOf(body.audience)?.service ?? body.audience;
  if (body.subject_token_type === SESSION_ID_TOKEN_TYPE) {
    return authenticateSession(context, { realm: { kind: "user", tenant }, token });
  }
  if (body.subject_token_type !== "urn:ietf:params:oauth:token-type:access_token") return undefined;
  if (token.startsWith(SERVICE_ACCOUNT_TOKEN_PREFIX)) {
    return authenticateServiceAccountToken(context, { tenant, token, audience });
  }
  if (!token.startsWith(OAUTH_ACCESS_TOKEN_PREFIX)) return undefined;
  const principal = await input.authenticateOAuthAccessToken({ tenant, token });
  const credential = principal?.credential;
  // An OAuth access token works only for the product of its grant.
  return credential?.type === "oauthAccessToken" && credential.product === audience ? principal : undefined;
}

/** The `client_id` of the JWT: the platform for a browser session, the application of an OAuth grant, else the caller. */
function clientIdOf(principal: Exclude<Principal, { type: "operator" }>): string {
  const { credential } = principal;
  if (credential.type === "session") return SESSION_CLIENT_ID;
  return credential.type === "oauthAccessToken" ? credential.applicationId : principal.id;
}

/**
 * `invalid_target` unless the receiver is the platform, a service of the
 * installation the tenant enabled, an active customer service of the tenant,
 * or a gateway route of the tenant that is switched on (`lookupGatewayRoute`).
 */
async function assertGatewayReceiver(
  context: RequestContext,
  input: { readonly tenantId: string; readonly audience: string },
): Promise<void> {
  if (input.audience === "platform") return;
  const route = gatewayRouteAudienceOf(input.audience);
  if (route !== undefined) {
    if (orThrowHttpError(await lookupGatewayRoute(context, route)) !== undefined) return;
    throw toHttpError(oauthError("invalid_target", "audience is not a service the caller may reach."));
  }
  if (isCustomerServiceSlug(input.audience)) {
    const services = orThrowHttpError(await lookupCustomerServices(context));
    if (services.some((service) => service.slug === input.audience && service.status === "active")) return;
    throw toHttpError(oauthError("invalid_target", "audience is not a service the caller may reach."));
  }
  const receiver = findRegisteredProduct(context, input.audience);
  if (
    receiver !== undefined &&
    (await isProductEnabled(context, { tenantId: input.tenantId, product: receiver.slug }))
  ) {
    return;
  }
  throw toHttpError(oauthError("invalid_target", "audience is not a service the caller may reach."));
}

/** The one answer to every `subject_token` that is not accepted. */
function refusedSubject(): Error {
  return toHttpError(oauthError("invalid_grant", "The subject_token is not valid for this service."));
}
