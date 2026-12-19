import type { IClaimedDelivery } from "./IClaimedDelivery.ts";
import type { IDeliveryTarget } from "./IDeliveryTarget.ts";

/**
 * A claimed delivery that is due, with its loaded target: what one attempt
 * needs.
 */
export interface IClaimedDeliveryAttempt {
  /** The claim of this replica. */
  readonly claimed: IClaimedDelivery;
  /** The delivery and, for a tenant subscription, the subscription. */
  readonly target: IDeliveryTarget;
}
