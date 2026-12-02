/**
 * A delivery that gets no attempt, and why.
 */
export interface DeadDeliveryInput {
  /** Id of the delivery, `whd_…` (tenant subscription) or `whp_…` (product). */
  readonly deliveryId: string;
  /** Why no attempt is made. */
  readonly error: string;
}
