/**
 * Names one delivery that is still kept.
 */
export interface DeliveryLookup {
  /** Id of the delivery, `whd_…`. */
  readonly deliveryId: string;
  /** Deliveries created before this moment are gone (retention). */
  readonly createdAfter: Date;
}
