import type { OutboxEventPayload } from "./OutboxEventPayload.ts";
import type { OutboxRelationshipDeletePayload } from "./OutboxRelationshipDeletePayload.ts";
import type { OutboxRelationshipWritePayload } from "./OutboxRelationshipWritePayload.ts";

/**
 * What one outbox message carries, by `kind`.
 */
export type OutboxPayload =
  | OutboxEventPayload
  | OutboxRelationshipWritePayload
  | OutboxRelationshipDeletePayload;
