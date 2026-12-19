/**
 * A user of a tenant whose ownership is checked.
 */
export interface IIsActiveTenantOwnerArgs {
  /** The tenant. */
  readonly tenantId: string;
  /** Id of the user. */
  readonly userId: string;
}
