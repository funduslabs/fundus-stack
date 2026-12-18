import type { RelationshipUpdate } from "@fundusstack/authz";

/**
 * A checked batch of relationship updates of a product in one tenant.
 */
export interface TenantRelationshipWriteInput {
  /** The updates, with SpiceDB objects. */
  readonly updates: readonly RelationshipUpdate[];
  /** The objects (`<type>:<id>`) the batch gives to the tenant. */
  readonly joining: ReadonlySet<string>;
  /** The tenant of the token. */
  readonly tenantId: string;
}
