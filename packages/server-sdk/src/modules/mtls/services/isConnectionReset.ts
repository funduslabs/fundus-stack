/** The codes of a connection that broke before the answer: reset, closed by the server, or closed while written to. */
const RESET_CODES: readonly string[] = ["ECONNRESET", "EPIPE", "UND_ERR_SOCKET"] as const;

/**
 * Whether undici's `fetch` failed because the connection broke before an
 * answer came, as when the server closes a kept-alive connection just as
 * the request is sent on it.
 *
 * @param error - What `fetch` rejected with; undici keeps the reason as `cause`.
 * @returns Whether the connection broke.
 */
export function isConnectionReset(error: unknown): boolean {
  const cause = error instanceof Error ? error.cause : undefined;
  const code = typeof cause === "object" && cause !== null && "code" in cause ? cause.code : undefined;
  return typeof code === "string" && RESET_CODES.includes(code);
}
