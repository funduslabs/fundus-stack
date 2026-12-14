/**
 * A delivery that gets no attempt, and why.
 */
export interface DeadDeliveryInput {
  /** Id of the delivery, to a tenant subscription or to a product. */
  readonly deliveryId: string;
  /** Why no attempt is made. */
  readonly error: string;
}
