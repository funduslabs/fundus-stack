import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IPrincipal } from "../interfaces/IPrincipal.ts";
import { invalidTokenError } from "../errors/invalidTokenError.ts";
import type { IOperationsContext } from "../interfaces/IOperationsContext.ts";
import { authenticateCredential } from "./authenticateCredential.ts";

/**
 * Authenticates the request with a credential its operation accepts
 * (`security`: alternatives of scheme names) and returns the principal.
 * Public operations (`security: []`) run without one (`undefined`); for
 * every other operation a missing or invalid credential is `401`
 * `unauthenticated`. Accepted: the user session cookie, the access token of a
 * service account issued for the platform, and a platform JWT (product credential or forwarded
 * product JWT) on a tenant host, and the operator session cookie on the
 * operator address. An operation that takes only OAuth access tokens (UserInfo)
 * answers `401` `invalid_token` with `WWW-Authenticate: Bearer` (RFC 6750).
 *
 * @param context - The operations context with the request and its host.
 * @param security - The operation's alternatives of scheme names; empty for a public operation.
 * @returns The principal or `undefined`, or `unauthenticated` or `invalid_token`.
 */
export async function authenticateRequest(
  context: IOperationsContext,
  security: readonly (readonly string[])[],
): Promise<IResult<IPrincipal | undefined, IRequestError>> {
  if (security.length === 0) return ok(undefined);
  const schemes = new Set(security.flat());
  const authenticated = await authenticateCredential(context, schemes);
  if (!authenticated.isOk) return authenticated;
  const principal = authenticated.value;
  if (principal === undefined && schemes.size === 1 && schemes.has("oauthAccessToken")) {
    return err(invalidTokenError("A valid OAuth access token is required."));
  }
  if (principal === undefined) {
    return err({ code: "unauthenticated", detail: "A valid credential is required." });
  }
  return ok(principal);
}
