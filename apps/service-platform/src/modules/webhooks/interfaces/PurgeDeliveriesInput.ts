/**
 * Which deliveries are past the retention.
 */
export interface PurgeDeliveriesInput {
  /** Deliveries created before this moment are deleted. */
  readonly createdBefore: Date;
}
