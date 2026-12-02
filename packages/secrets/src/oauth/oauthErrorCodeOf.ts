/** An OAuth error code as RFC 6749 §5.2 allows it, kept short. */
const ERROR_CODE_PATTERN = /^[\x20-\x21\x23-\x5b\x5d-\x7e]{1,64}$/;

/**
 * The `error` of an OAuth error response or callback, or `undefined` when
 * there is none or it is not a well-formed code. `error_description` is
 * never read, so nothing a target writes reaches a message or a log.
 */
export function oauthErrorCodeOf(value: unknown): string | undefined {
  const error = typeof value === "object" && value !== null ? (value as { error?: unknown }).error : value;
  return typeof error === "string" && ERROR_CODE_PATTERN.test(error) ? error : undefined;
}
