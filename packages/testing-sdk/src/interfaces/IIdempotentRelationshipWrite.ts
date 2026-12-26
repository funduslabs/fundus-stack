import type { IWriteTenantRelationshipsArgs } from "./IWriteTenantRelationshipsArgs.ts";

/** A batch of relationship updates sent with an `Idempotency-Key`. */
export interface IIdempotentRelationshipWrite extends IWriteTenantRelationshipsArgs {
  /** The body of the request, to tell a retry from a reuse of the key. */
  readonly text: string;
  /** The id of the `relationship-updates` resource it answers. */
  readonly id: string;
  /** The key of the write in the fake platform's state, the tenant and the `Idempotency-Key`. */
  readonly storeKey: string;
}
