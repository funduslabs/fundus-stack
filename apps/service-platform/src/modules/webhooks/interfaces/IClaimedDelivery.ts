/**
 * A due delivery the worker of this replica claimed.
 */
export interface IClaimedDelivery {
  /** The tenant. */
  readonly tenantId: string;
  /** Id of the delivery. */
  readonly id: string;
  /** Token of this claim; a later claim of the same delivery gets another. */
  readonly claimToken: string;
}
