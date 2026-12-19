import type { TokenSource } from "./interfaces/TokenSource.ts";

/** The current token; a caller's abort stops its wait without cancelling the shared login. */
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
