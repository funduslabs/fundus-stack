import type { ClaimedMessage } from "./ClaimedMessage.ts";

/**
 * A failed attempt at a claimed message.
 */
export interface MessageFailure<TMessage extends ClaimedMessage> {
  /** The message. */
  readonly message: TMessage;
  /** Why the attempt failed. */
  readonly error: string;
}
