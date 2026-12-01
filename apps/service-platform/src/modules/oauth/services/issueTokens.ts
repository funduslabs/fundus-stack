import type { ProductCredentialResponse } from "../../../generated/interfaces/ProductCredentialResponse.ts";
import type { TokenRequestBody } from "../../../generated/interfaces/TokenRequestBody.ts";
import type { UserTokenResponse } from "../../../generated/interfaces/UserTokenResponse.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { issueProductCredential, oauthError, readClientAuthentication } from "../../identity/index.ts";
import { authenticateApplication } from "./authenticateApplication.ts";
import { exchangeAuthorizationCode } from "./exchangeAuthorizationCode.ts";
import { refreshTokens } from "./refreshTokens.ts";

/** Ids of applications (`client_id`). */
const APPLICATION_ID = /^app_/u;

/**
 * The token endpoint by `grant_type`: `authorization_code` and
 * `refresh_token` for applications, `client_credentials` for products
 * only; an application asking for it is `unauthorized_client`.
 */
export async function issueTokens(
  context: RequestContext,
  body: TokenRequestBody,
): Promise<UserTokenResponse | ProductCredentialResponse> {
  switch (body.grant_type) {
    case "authorization_code":
      return exchangeAuthorizationCode(context, {
        application: await authenticateApplication(context, { body }),
        body,
      });
    case "refresh_token":
      return refreshTokens(context, { application: await authenticateApplication(context, { body }), body });
    case "client_credentials": {
      const clientId = readClientAuthentication(context, body)?.clientId ?? body.client_id ?? "";
      if (APPLICATION_ID.test(clientId)) {
        await authenticateApplication(context, { body });
        throw oauthError("unauthorized_client", "client_credentials is reserved for products.");
      }
      return issueProductCredential(context, { body });
    }
  }
}
