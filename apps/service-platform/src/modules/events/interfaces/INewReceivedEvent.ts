import type { IReceivedEvent } from "./IReceivedEvent.ts";

/**
 * A delivered event to record; tenant and time are set by the repository.
 */
export type INewReceivedEvent = Pick<
  IReceivedEvent,
  "id" | "producer" | "idempotencyKey" | "payload" | "contentHash"
>;
