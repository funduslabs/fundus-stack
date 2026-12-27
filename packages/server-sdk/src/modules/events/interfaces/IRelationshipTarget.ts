import type { IResult } from "@fundusstack/platform-sdk/core";
import type { IRelationshipDeleteDelivery } from "./IRelationshipDeleteDelivery.ts";
import type { IRelationshipWriteDelivery } from "./IRelationshipWriteDelivery.ts";

/**
 * Where queued relationship changes go: SpiceDB directly in the platform,
 * the platform's authorisation API in a product. A failed result (or a
 * rejection) makes the outbox retry with backoff.
 */
export interface IRelationshipTarget<TUpdate, TFilter> {
  /** Applies relationship updates. */
  readonly write: (delivery: IRelationshipWriteDelivery<TUpdate>) => Promise<IResult<void, unknown>>;
  /** Deletes the relationships a filter selects. */
  readonly delete: (delivery: IRelationshipDeleteDelivery<TFilter>) => Promise<IResult<void, unknown>>;
}
