/**
 * A due delivery to a product the worker of this replica claimed. A type
 * alias, so it can type the rows of a raw query.
 */
export type ClaimedProductDelivery = {
  /** The tenant. */
  readonly tenantId: string;
  /** Id of the delivery, `whp_…`. */
  readonly id: string;
  /** Token of this claim; a later claim of the same delivery gets another. */
  readonly claimToken: string;
};
