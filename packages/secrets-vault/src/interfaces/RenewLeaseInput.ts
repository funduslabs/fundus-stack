/**
 * Which lease to renew and for how long.
 */
export interface RenewLeaseInput {
  /** Id of the lease. */
  readonly leaseId: string;
  /** The extension the caller asks for, in milliseconds; Vault may grant less. Absent: the role's default. */
  readonly increment?: number;
}
