import type { IRelationshipUpdate } from "@fundusstack/server-sdk/spicedb";

/**
 * A batch of relationship updates in a tenant, in SpiceDB's form.
 */
export interface IToCustomerTenantLinksArgs {
  /** The tenant of the request. */
  readonly tenantId: string;
  /** The updates. */
  readonly updates: readonly IRelationshipUpdate[];
}
