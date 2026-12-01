import type { RelationshipUpdate } from "./RelationshipUpdate.ts";

/** Input of `authz.updateRelationships`. */
export interface UpdateRelationshipsInput {
  /** 1 to 1000 updates, applied atomically. */
  readonly updates: readonly RelationshipUpdate[];
  /** `Idempotency-Key` of the batch, e.g. the outbox message id. */
  readonly idempotencyKey?: string;
}
