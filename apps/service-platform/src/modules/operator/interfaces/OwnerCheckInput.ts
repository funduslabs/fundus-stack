/**
 * A user of a tenant whose ownership is checked.
 */
export interface OwnerCheckInput {
  /** The tenant, `ten_…`. */
  readonly tenantId: string;
  /** Id of the user, `usr_…`. */
  readonly userId: string;
}
