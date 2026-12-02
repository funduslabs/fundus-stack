/**
 * Names one webhook delivery.
 */
export interface DeliveryIdInput {
  /** Id of the delivery, `whd_…` (tenant subscription) or `whp_…` (product). */
  readonly deliveryId: string;
}
