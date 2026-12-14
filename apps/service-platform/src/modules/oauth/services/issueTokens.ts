import { isUuid } from "@funduslabs/core";
import type { ProductCredentialResponse } from "../interfaces/ProductCredentialResponse.ts";
import type { TokenRequestBody } from "../interfaces/TokenRequestBody.ts";
import type { UserTokenResponse } from "../interfaces/UserTokenResponse.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { issueProductCredential, oauthError, readClientAuthentication } from "../../identity/index.ts";
import { authenticateApplication } from "./authenticateApplication.ts";
import { exchangeAuthorizationCode } from "./exchangeAuthorizationCode.ts";
import { refreshTokens } from "./refreshTokens.ts";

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
        application: await authenticateApplication(context, { body, endpoint: "token" }),
        body,
      });
    case "refresh_token":
      return refreshTokens(context, {
        application: await authenticateApplication(context, { body, endpoint: "token" }),
        body,
      });
    case "client_credentials": {
      const clientId = readClientAuthentication(context, body)?.clientId ?? "";
      // An application's `client_id` is its id, a UUID; a product's is its slug.
      if (isUuid(clientId)) {
        await authenticateApplication(context, { body, endpoint: "token" });
        throw oauthError("unauthorized_client", "client_credentials is reserved for products.");
      }
      return issueProductCredential(context, { body });
    }
  }
}
