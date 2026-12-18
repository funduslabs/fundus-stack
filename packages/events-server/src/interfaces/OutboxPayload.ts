import type { OutboxEventPayload } from "./OutboxEventPayload.ts";
import type { OutboxRelationshipDeletePayload } from "./OutboxRelationshipDeletePayload.ts";
import type { OutboxRelationshipWritePayload } from "./OutboxRelationshipWritePayload.ts";

/**
 * What one outbox message carries, by `kind`, stored in the `payload`
 * column.
 */
export type OutboxPayload<TUpdate, TFilter> =
  | OutboxEventPayload
  | OutboxRelationshipWritePayload<TUpdate>
  | OutboxRelationshipDeletePayload<TFilter>;
