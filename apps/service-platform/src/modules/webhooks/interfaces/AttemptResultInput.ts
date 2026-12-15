import type { AttemptOutcome } from "./AttemptOutcome.ts";
import type { SubscriptionDeliveryTarget } from "./SubscriptionDeliveryTarget.ts";

/**
 * A delivery attempt to a tenant subscription that ended, to record.
 */
export interface AttemptResultInput {
  /** The delivery and its subscription as loaded before the attempt. */
  readonly target: SubscriptionDeliveryTarget;
  /** Token of the claim that made the attempt. */
  readonly claimToken: string;
  /** How the attempt ended. */
  readonly outcome: AttemptOutcome;
}
