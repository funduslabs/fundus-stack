/**
 * A delivery that gets no attempt, and why, under the claim that decided it.
 */
export interface IMarkDeliveryDeadArgs {
  /** Id of the delivery. */
  readonly deliveryId: string;
  /** Token of the claim; nothing changes when another claim holds the delivery. */
  readonly claimToken: string;
  /** Why no attempt is made. */
  readonly error: string;
}
