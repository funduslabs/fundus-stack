import type { IRelationshipUpdate } from "./IRelationshipUpdate.ts";

/** Input of `authz.updateRelationships`. */
export interface IUpdateRelationshipsArgs {
  /** 1 to 1000 updates, applied atomically. */
  readonly updates: readonly IRelationshipUpdate[];
  /** `Idempotency-Key` of the batch, e.g. the outbox message id. */
  readonly idempotencyKey?: string;
}
