import type { IRequestError } from "@fundusstack/server-sdk/http";
import { oauthError } from "../../../errors/oauthError.ts";

/**
 * The one answer to every failed client authentication: `401`
 * `invalid_client` with `WWW-Authenticate` (RFC 6749 §5.2).
 *
 * @returns The error.
 */
export function invalidClientError(): IRequestError {
  return oauthError("invalid_client", "Client authentication failed.");
}
