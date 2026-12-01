/**
 * How many due deliveries to claim.
 */
export interface ClaimDeliveriesInput {
  /** At most this many. */
  readonly limit: number;
}
