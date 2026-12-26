/**
 * What `the platform received the event …` waits for.
 */
export interface IWaitForEventArgs {
  /** The event type. */
  readonly type: string;
  /** How long to wait, in milliseconds. */
  readonly timeoutMs: number;
  /** A shape the event must contain. */
  readonly shape?: unknown;
}
