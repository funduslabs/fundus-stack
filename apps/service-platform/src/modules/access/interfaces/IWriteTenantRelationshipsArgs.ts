import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";

/**
 * A checked batch of relationship updates of a product in one tenant.
 */
export interface IWriteTenantRelationshipsArgs {
  /** The updates, with SpiceDB objects. */
  readonly updates: readonly IRelationshipUpdate[];
  /** The objects (`<type>:<id>`) the batch gives to the tenant. */
  readonly joining: ReadonlySet<string>;
  /** The tenant of the token. */
  readonly tenantId: string;
}
