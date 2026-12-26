import type { IError } from "@fundusstack/platform-sdk/core";
import type { IOAuthResponse } from "../interfaces/IOAuthResponse.ts";
import { oauthErrorCodeOf } from "../services/oauthErrorCodeOf.ts";

/**
 * The `IError` for a failed token, registration or revocation
 * request. `invalid_grant` is `oauth_grant_invalid`: the person's grant
 * was revoked or expired, so the product marks the connection broken.
 * `invalid_client` and `unauthorized_client` are `oauth_client_invalid`.
 *
 * @param response - The answer of the target; only its status and known error code are read.
 * @param issuer - The issuer of the target, named in the error message.
 * @returns The error for the answer, with the OAuth error code in its details when it is a known one.
 */
export function tokenErrorOf(response: IOAuthResponse, issuer: string): IError {
  const error = oauthErrorCodeOf(response.body);
  const cause = { issuer, targetStatus: response.status, ...(error === undefined ? {} : { error }) };
  if (response.status >= 500)
    return { code: "oauth_target_unavailable", detail: "The target could not answer.", cause };
  if (error === "invalid_grant") {
    return {
      code: "oauth_grant_invalid",
      detail: "The grant was revoked or has expired; connect again.",
      cause,
    };
  }
  if (error === "invalid_client" || error === "unauthorized_client" || response.status === 401) {
    return { code: "oauth_client_invalid", detail: "The target refused the client.", cause };
  }
  return { code: "oauth_target_rejected", detail: "The target rejected the request.", cause };
}
