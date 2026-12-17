import type { ClaimedDelivery } from "./ClaimedDelivery.ts";
import type { DeliveryTarget } from "./DeliveryTarget.ts";

/**
 * A claimed delivery that is due, with its loaded target: what one attempt
 * needs.
 */
export interface ClaimedDeliveryAttempt {
  /** The claim of this replica. */
  readonly claimed: ClaimedDelivery;
  /** The delivery and, for a tenant subscription, the subscription. */
  readonly target: DeliveryTarget;
}
