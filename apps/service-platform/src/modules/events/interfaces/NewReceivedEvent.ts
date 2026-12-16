import type { ReceivedEvent } from "./ReceivedEvent.ts";

/**
 * A delivered event to record; tenant and time are set by the repository.
 */
export type NewReceivedEvent = Pick<
  ReceivedEvent,
  "id" | "producer" | "idempotencyKey" | "payload" | "contentHash"
>;
