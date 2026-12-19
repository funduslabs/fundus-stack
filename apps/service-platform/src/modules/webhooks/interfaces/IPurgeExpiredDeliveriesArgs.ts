/**
 * Which deliveries are past the retention.
 */
export interface IPurgeExpiredDeliveriesArgs {
  /** Deliveries created before this moment are deleted. */
  readonly createdBefore: Date;
}
