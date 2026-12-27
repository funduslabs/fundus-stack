/**
 * The part of a claimed outbox message the dispatcher reads.
 */
export interface IClaimedMessage {
  /** Id of the message. */
  readonly id: string;
  /** Attempts so far, including this one. */
  readonly attempts: number;
}
