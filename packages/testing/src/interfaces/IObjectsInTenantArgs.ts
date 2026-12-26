import type { IConsistency, IObjectReference, ISpiceDbContext } from "@fundusstack/server-sdk/spicedb";

/**
 * Input of `objectsInTenant`.
 */
export interface IObjectsInTenantArgs {
  /** Where SpiceDB is. */
  readonly state: ISpiceDbContext;
  /** The tenant. */
  readonly tenantId: string;
  /** The objects to check. */
  readonly objects: readonly IObjectReference[];
  /** How fresh the answer must be. */
  readonly consistency: IConsistency;
}
