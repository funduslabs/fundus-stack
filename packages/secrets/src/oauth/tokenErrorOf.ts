import { FundusError } from "@fundusstack/core";
import type { OAuthResponse } from "./interfaces/OAuthResponse.ts";
import { oauthErrorCodeOf } from "./oauthErrorCodeOf.ts";

/**
 * The `FundusError` for a failed token, registration or revocation
 * request. `invalid_grant` is `oauth_grant_invalid`: the person's grant
 * was revoked or expired, so the product marks the connection broken.
 * `invalid_client` and `unauthorized_client` are `oauth_client_invalid`.
 */
export function tokenErrorOf(response: OAuthResponse, issuer: string): FundusError {
  const error = oauthErrorCodeOf(response.body);
  const details = { issuer, targetStatus: response.status, ...(error === undefined ? {} : { error }) };
  if (response.status >= 500) {
    return new FundusError("oauth_target_unavailable", "The target could not answer.", {
      status: 503,
      details,
    });
  }
  if (error === "invalid_grant") {
    return new FundusError("oauth_grant_invalid", "The grant was revoked or has expired; connect again.", {
      status: 409,
      details,
    });
  }
  if (error === "invalid_client" || error === "unauthorized_client" || response.status === 401) {
    return new FundusError("oauth_client_invalid", "The target refused the client.", {
      status: 502,
      details,
    });
  }
  return new FundusError("oauth_target_rejected", "The target rejected the request.", {
    status: 502,
    details,
  });
}
