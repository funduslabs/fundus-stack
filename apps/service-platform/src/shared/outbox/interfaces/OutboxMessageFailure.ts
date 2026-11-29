import type { ClaimedOutboxMessage } from "./ClaimedOutboxMessage.ts";

/**
 * A failed attempt at an outbox message.
 */
export interface OutboxMessageFailure {
  /** The message. */
  readonly message: ClaimedOutboxMessage;
  /** Why the attempt failed. */
  readonly error: string;
}
