import type { OutboxPayload } from "./OutboxPayload.ts";

/**
 * A new outbox message.
 */
export interface OutboxMessageInput {
  /** Id of the message. */
  readonly id: string;
  /** What it carries. */
  readonly payload: OutboxPayload;
}
