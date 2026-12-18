import type { IResult } from "@fundusstack/core";
import type { RelationshipDeleteDelivery } from "./RelationshipDeleteDelivery.ts";
import type { RelationshipWriteDelivery } from "./RelationshipWriteDelivery.ts";

/**
 * Where queued relationship changes go: SpiceDB directly in the platform,
 * the platform's authorisation API in a product. A failed result (or a
 * rejection) makes the outbox retry with backoff.
 */
export interface RelationshipTarget<TUpdate, TFilter> {
  /** Applies relationship updates. */
  readonly write: (delivery: RelationshipWriteDelivery<TUpdate>) => Promise<IResult<void, unknown>>;
  /** Deletes the relationships a filter selects. */
  readonly delete: (delivery: RelationshipDeleteDelivery<TFilter>) => Promise<IResult<void, unknown>>;
}
