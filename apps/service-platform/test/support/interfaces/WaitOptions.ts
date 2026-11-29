/**
 * How long `waitUntil` waits and what it reports when it gives up.
 */
export interface WaitOptions {
  /** Maximum wait in milliseconds. */
  readonly timeoutMs: number;
  /** What is awaited, for the timeout message (e.g. `a mail to alice`). */
  readonly description: string;
}
