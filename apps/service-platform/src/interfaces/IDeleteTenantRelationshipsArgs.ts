import type { IObjectReference } from "@fundusstack/server-sdk/spicedb";

/**
 * The tenant whose relationships `deleteTenantRelationships` deletes.
 */
export interface IDeleteTenantRelationshipsArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** Objects known to be the tenant's, also without a relation `tenant`: its users, teams, roles and service accounts. */
  readonly objects: readonly IObjectReference[];
}
