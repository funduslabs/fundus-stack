import { toHttpError } from "@fundusstack/server";
import { FundusError, isUuid } from "@fundusstack/core";
import type { ProductCredentialResponse } from "../interfaces/ProductCredentialResponse.ts";
import type { TokenRequestBody } from "../interfaces/TokenRequestBody.ts";
import type { UserTokenResponse } from "../interfaces/UserTokenResponse.ts";
import { GATEWAY_NAME } from "../../../constants/GATEWAY_NAME.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { exchangeGatewayCredential } from "../services/exchangeGatewayCredential.ts";
import { exchangeToken } from "../services/exchangeToken.ts";
import { findServiceAccountClient } from "../services/findServiceAccountClient.ts";
import { issueDelegatedToken } from "../services/issueDelegatedToken.ts";
import { issueServiceAccountToken } from "../services/issueServiceAccountToken.ts";
import { issueServiceToken } from "../services/issueServiceToken.ts";
import { oauthError } from "../../../errors/oauthError.ts";
import { readClientAuthentication } from "../services/readClientAuthentication.ts";
import type { ServiceAccountAccessToken } from "../interfaces/ServiceAccountAccessToken.ts";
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
 *
 * The host of a tenant that is being deleted serves this endpoint only for
 * the JWT of a service; every other grant is `404` there, like the rest of
 * that host.
 */
export async function issueTokens(
  context: RequestContext,
  body: TokenRequestBody,
  peerName: string | undefined,
): Promise<UserTokenResponse | ProductCredentialResponse | ServiceAccountAccessToken> {
  switch (body.grant_type) {
    case "authorization_code":
      assertActiveHost(context);
      return exchangeAuthorizationCode(context, {
        application: await authenticateApplication(context, { body, endpoint: "token" }),
        body,
      });
    case "refresh_token":
      assertActiveHost(context);
      return refreshTokens(context, {
        application: await authenticateApplication(context, { body, endpoint: "token" }),
        body,
      });
    case "client_credentials": {
      const account = await findServiceAccountClient(context, body);
      if (account !== undefined) {
        assertActiveHost(context);
        return issueServiceAccountToken(context, { body, account });
      }
      await refuseApplication(context, body);
      return issueServiceToken(context, { body });
    }
    case "urn:ietf:params:oauth:grant-type:token-exchange": {
      assertActiveHost(context);
      if (body.client_id === GATEWAY_NAME) {
        return exchangeGatewayCredential(context, {
          body,
          peerName,
          authenticateOAuthAccessToken: (input) => authenticateOAuthAccessToken(context, input),
        });
      }
      await refuseApplication(context, body);
      return exchangeToken(context, { body });
    }
    case "urn:ietf:params:oauth:grant-type:jwt-bearer": {
      assertActiveHost(context);
      await refuseApplication(context, body);
      return issueDelegatedToken(context, { body });
    }
  }
}

/** `404` on the host of a tenant that is not active (on the operator address the grant checks the tenant). */
function assertActiveHost(context: RequestContext): void {
  if (context.tenant === undefined || context.tenant.status === "active") return;
  throw new FundusError("not_found", `No operation has the path ${context.url.pathname}.`, {
    status: 404,
  });
}

/**
 * Applications are no services of the installation: one that authenticates
 * is refused with `unauthorized_client`, one that does not is a failed
 * client authentication. An application's `client_id` is its id, a UUID; a
 * service's is its slug.
 */
async function refuseApplication(
  context: RequestContext,
  body: Extract<
    TokenRequestBody,
    {
      grant_type:
        | "client_credentials"
        | "urn:ietf:params:oauth:grant-type:token-exchange"
        | "urn:ietf:params:oauth:grant-type:jwt-bearer";
    }
  >,
): Promise<void> {
  const clientId = readClientAuthentication(context, body)?.clientId ?? "";
  if (!isUuid(clientId)) return;
  await authenticateApplication(context, { body, endpoint: "token" });
  throw toHttpError(
    oauthError("unauthorized_client", `${body.grant_type} is reserved for the services of the installation.`),
  );
}
