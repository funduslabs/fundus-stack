import type { Consistency, ObjectReference, SpiceDbContext } from "@fundusstack/authz";

/**
 * Input of `objectsInTenant`.
 */
export interface TenantObjectsInput {
  /** Where SpiceDB is. */
  readonly state: SpiceDbContext;
  /** The tenant. */
  readonly tenantId: string;
  /** The objects to check. */
  readonly objects: readonly ObjectReference[];
  /** How fresh the answer must be. */
  readonly consistency: Consistency;
}
