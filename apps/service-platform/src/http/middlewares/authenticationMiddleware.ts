import type { Middleware } from "@fundusstack/server";
import type { RequestContext } from "../../shared/interfaces/RequestContext.ts";
import { FundusError } from "@fundusstack/core";
import { invalidTokenError } from "../../modules/oauth/index.ts";
import { authenticateCredential } from "./authenticateCredential.ts";

/**
 * Authenticates the request with a credential its operation accepts
 * (`security` of the API document) and adds the principal to the context.
 * Public operations (`security: []`) run without one; for every other
 * operation a missing or invalid credential is `401` `unauthenticated`.
 * Accepted: the user session cookie, a personal access token or API token,
 * and a platform JWT (product credential or forwarded product JWT) on a
 * tenant host, and the operator session cookie on the base host. An
 * operation that takes only OAuth access tokens (UserInfo) answers `401`
 * `invalid_token` with `WWW-Authenticate: Bearer` (RFC 6750).
 */
export const authenticationMiddleware: Middleware<RequestContext> = async (context, next) => {
  const security = context.operation?.security;
  if (security === undefined || security.length === 0) return next(context);
  const schemes = new Set(security.flat());
  const principal = await authenticateCredential(context, schemes);
  if (principal === undefined && schemes.size === 1 && schemes.has("oauthAccessToken")) {
    throw invalidTokenError("A valid OAuth access token is required.");
  }
  if (principal === undefined) {
    throw new FundusError("unauthenticated", "A valid credential is required.", { status: 401 });
  }
  return next({ ...context, principal });
};
