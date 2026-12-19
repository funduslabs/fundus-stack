/**
 * OAuth error codes passed on in error details (RFC 6749, RFC 6750, RFC
 * 7009, RFC 7591, RFC 8707, OpenID Connect). Anything else a target
 * sends is left out, as it could echo a credential.
 */
const KNOWN_ERROR_CODES: readonly string[] = [
  "invalid_request",
  "invalid_client",
  "invalid_grant",
  "unauthorized_client",
  "unsupported_grant_type",
  "invalid_scope",
  "invalid_target",
  "access_denied",
  "unsupported_response_type",
  "server_error",
  "temporarily_unavailable",
  "unsupported_token_type",
  "invalid_redirect_uri",
  "invalid_client_metadata",
  "invalid_software_statement",
  "unapproved_software_statement",
  "invalid_token",
  "insufficient_scope",
  "interaction_required",
  "login_required",
  "consent_required",
] as const;

/**
 * The `error` of an OAuth error response or callback, or `undefined` when
 * there is none or it is not a known code. `error_description` is never
 * read, so nothing a target writes reaches a message or a log.
 *
 * @param body - The parsed JSON body or callback parameters of the answer, of unknown shape.
 * @returns The known error code, or `undefined`.
 */
export function oauthErrorCodeOf(body: unknown): string | undefined {
  const error: unknown = typeof body === "object" && body !== null ? Reflect.get(body, "error") : undefined;
  return typeof error === "string" && KNOWN_ERROR_CODES.includes(error) ? error : undefined;
}
