/**
 * Names one delivery that is still kept.
 */
export interface IDeliveryLookup {
  /** Id of the delivery. */
  readonly deliveryId: string;
  /** Deliveries created before this moment are gone (retention). */
  readonly createdAfter: Date;
}
