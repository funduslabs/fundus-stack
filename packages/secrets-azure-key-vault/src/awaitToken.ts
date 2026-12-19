import type { TokenSource } from "./interfaces/TokenSource.ts";

/** The current token; a caller's abort stops its wait without cancelling the shared login.
 *
 * @param tokens - The token source that logs in and holds the token.
 * @param signal - Aborts the wait of this caller; absent when the wait cannot be cancelled.
 * @returns The access token to send to Key Vault.
 */
export async function awaitToken(tokens: TokenSource, signal: AbortSignal | undefined): Promise<string> {
  if (signal === undefined) return (await tokens.token()).token;
  signal.throwIfAborted();
  const listening = new AbortController();
  const aborted = new Promise<never>((_, reject) => {
    signal.addEventListener("abort", () => reject(signal.reason), { once: true, signal: listening.signal });
  });
  try {
    return (await Promise.race([tokens.token(), aborted])).token;
  } finally {
    listening.abort();
  }
}
