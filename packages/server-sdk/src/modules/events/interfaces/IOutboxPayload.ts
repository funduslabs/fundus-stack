import type { IOutboxEventPayload } from "./IOutboxEventPayload.ts";
import type { IOutboxRelationshipDeletePayload } from "./IOutboxRelationshipDeletePayload.ts";
import type { IOutboxRelationshipWritePayload } from "./IOutboxRelationshipWritePayload.ts";

/**
 * What one outbox message carries, by `kind`, stored in the `payload`
 * column.
 */
export type IOutboxPayload<TUpdate, TFilter> =
  | IOutboxEventPayload
  | IOutboxRelationshipWritePayload<TUpdate>
  | IOutboxRelationshipDeletePayload<TFilter>;
