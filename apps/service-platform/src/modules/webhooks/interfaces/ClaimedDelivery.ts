/**
 * A due delivery the worker of this replica claimed. A type alias, so it
 * can type the rows of a raw query.
 */
export type ClaimedDelivery = {
  /** The tenant. */
  readonly tenantId: string;
  /** Id of the delivery, `whd_…` (tenant subscription) or `whp_…` (product). */
  readonly id: string;
};
