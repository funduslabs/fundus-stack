import { err, type IResult, isUuid, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IProductCredentialResponse } from "../interfaces/IProductCredentialResponse.ts";
import type { ITokenRequestBody } from "../interfaces/ITokenRequestBody.ts";
import type { IUserTokenResponse } from "../interfaces/IUserTokenResponse.ts";
import { GATEWAY_NAME } from "../../../constants/GATEWAY_NAME.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { exchangeGatewayCredential } from "../services/exchangeGatewayCredential.ts";
import { exchangeToken } from "../services/exchangeToken.ts";
import { findServiceAccountClient } from "../services/findServiceAccountClient.ts";
import { isDemoServiceClient } from "./isDemoServiceClient.ts";
import { issueFillerToken } from "./issueFillerToken.ts";
import { issueInstallationToken } from "./issueInstallationToken.ts";
import { issueDelegatedToken } from "../services/issueDelegatedToken.ts";
import { issueServiceAccountToken } from "../services/issueServiceAccountToken.ts";
import { issueServiceToken } from "../services/issueServiceToken.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { readClientAuthentication } from "../services/readClientAuthentication.ts";
import type { IServiceAccountAccessToken } from "../interfaces/IServiceAccountAccessToken.ts";
import { authenticateApplication } from "./authenticateApplication.ts";
import { authenticateOAuthAccessToken } from "./authenticateOAuthAccessToken.ts";
import { exchangeAuthorizationCode } from "./exchangeAuthorizationCode.ts";
import { refreshTokens } from "./refreshTokens.ts";

/**
 * The token endpoint by `grant_type`: `authorization_code` and
 * `refresh_token` for applications; `client_credentials`, `token-exchange`
 * and `jwt-bearer` for the services of the installation, which get a JWT
 * (policy § 9.6). An application asking for either is `unauthorized_client`
 * once it has authenticated. A service account of the tenant gets an opaque
 * access token with `client_credentials` instead (policy § 9.3). A token
 * exchange with `client_id` `service-gateway` is the gateway's, for the
 * session ID or opaque token of a client (`exchangeGatewayCredential`).
 * The service that manages the demos is no product: it gets a JWT only for the
 * installation (`issueInstallationToken`) and for the invented people of a
 * demo it fills (`issueFillerToken`), and cannot exchange one.
 *
 * The host of a tenant that is being deleted serves this endpoint only for
 * the JWT of a service; every other grant is `404` there, like the rest of
 * that host.
 *
 * @param context - The request.
 * @param body - The form body.
 * @param peerName - The common name of the client certificate of the connection.
 * @returns The tokens, or why they are refused.
 */
export async function issueTokens(
  context: IRequestContext,
  body: ITokenRequestBody,
  peerName: string | undefined,
): Promise<
  IResult<IUserTokenResponse | IProductCredentialResponse | IServiceAccountAccessToken, IRequestError>
> {
  if (body.grant_type === "client_credentials") return issueClientCredentials(context, body);
  const host = activeHost(context);
  if (!host.isOk) return host;
  switch (body.grant_type) {
    case "authorization_code": {
      const application = await authenticateApplication(context, { body, endpoint: "token" });
      if (!application.isOk) return application;
      return exchangeAuthorizationCode(context, { application: application.value, body });
    }
    case "refresh_token": {
      const application = await authenticateApplication(context, { body, endpoint: "token" });
      if (!application.isOk) return application;
      return refreshTokens(context, { application: application.value, body });
    }
    case "urn:ietf:params:oauth:grant-type:token-exchange":
      return issueExchangedToken(context, { body, peerName });
    case "urn:ietf:params:oauth:grant-type:jwt-bearer":
      return issueUserToken(context, body);
  }
}

/** The client credentials grant: of a service account of the tenant, or of a service of the installation. */
async function issueClientCredentials(
  context: IRequestContext,
  body: Extract<ITokenRequestBody, { grant_type: "client_credentials" }>,
): Promise<IResult<IProductCredentialResponse | IServiceAccountAccessToken, IRequestError>> {
  const account = await findServiceAccountClient(context, body);
  if (!account.isOk) return account;
  if (account.value !== undefined) {
    const host = activeHost(context);
    if (!host.isOk) return host;
    return issueServiceAccountToken(context, { body, account: account.value });
  }
  const refused = await refuseApplication(context, body);
  if (!refused.isOk) return refused;
  const isDemoService = isDemoServiceClient(context, body);
  if (!isDemoService.isOk) return isDemoService;
  return isDemoService.value
    ? issueInstallationToken(context, { body })
    : issueServiceToken(context, { body });
}

/** The jwt-bearer grant: of a service a user delegates to, or of the service that fills a demo. */
async function issueUserToken(
  context: IRequestContext,
  body: Extract<ITokenRequestBody, { grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer" }>,
): Promise<IResult<IProductCredentialResponse, IRequestError>> {
  const refused = await refuseApplication(context, body);
  if (!refused.isOk) return refused;
  const isDemoService = isDemoServiceClient(context, body);
  if (!isDemoService.isOk) return isDemoService;
  return isDemoService.value ? issueFillerToken(context, { body }) : issueDelegatedToken(context, { body });
}

/** The token exchange grant: of the gateway for a credential of a client, or of a service of the installation. */
async function issueExchangedToken(
  context: IRequestContext,
  input: {
    readonly body: Extract<
      ITokenRequestBody,
      { grant_type: "urn:ietf:params:oauth:grant-type:token-exchange" }
    >;
    readonly peerName: string | undefined;
  },
): Promise<IResult<IProductCredentialResponse, IRequestError>> {
  const { body } = input;
  if (body.client_id === GATEWAY_NAME) {
    return exchangeGatewayCredential(context, {
      body,
      peerName: input.peerName,
      authenticateOAuthAccessToken: (token) => authenticateOAuthAccessToken(context, token),
    });
  }
  const refused = await refuseApplication(context, body);
  return refused.isOk ? exchangeToken(context, { body }) : refused;
}

/** `404` on the host of a tenant that is not active (on the operator address the grant checks the tenant). */
function activeHost(context: IRequestContext): IResult<void, IRequestError> {
  if (context.tenant === undefined || context.tenant.status === "active") return ok(undefined);
  return err({ code: "not_found", detail: `No operation has the path ${context.url.pathname}.` });
}

/**
 * Applications are no services of the installation: one that authenticates
 * is refused with `unauthorized_client`, one that does not is a failed
 * client authentication. An application's `client_id` is its id, a UUID; a
 * service's is its slug.
 */
async function refuseApplication(
  context: IRequestContext,
  body: Extract<
    ITokenRequestBody,
    {
      grant_type:
        | "client_credentials"
        | "urn:ietf:params:oauth:grant-type:token-exchange"
        | "urn:ietf:params:oauth:grant-type:jwt-bearer";
    }
  >,
): Promise<IResult<void, IRequestError>> {
  const presented = readClientAuthentication(context, body);
  if (!presented.isOk) return presented;
  if (!isUuid(presented.value?.clientId ?? "")) return ok(undefined);
  const application = await authenticateApplication(context, { body, endpoint: "token" });
  if (!application.isOk) return application;
  return err(
    oauthError("unauthorized_client", `${body.grant_type} is reserved for the services of the installation.`),
  );
}
