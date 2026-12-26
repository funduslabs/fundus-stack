/**
 * How long `waitUntil` waits and what it reports when it gives up.
 */
export interface IWaitUntilArgs {
  /** Maximum wait in milliseconds. */
  readonly timeoutMs: number;
  /** What is awaited, for the timeout message (e.g. `a mail to alice`). */
  readonly description: string;
  /** Pause between two attempts in milliseconds; 100 when absent. */
  readonly intervalMs?: number;
}
