/**
 * A user of a tenant whose ownership is checked.
 */
export interface OwnerCheckInput {
  /** The tenant. */
  readonly tenantId: string;
  /** Id of the user. */
  readonly userId: string;
}
