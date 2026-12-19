import type { IAttemptOutcome } from "./IAttemptOutcome.ts";
import type { ISubscriptionDeliveryTarget } from "./ISubscriptionDeliveryTarget.ts";

/**
 * A delivery attempt to a tenant subscription that ended, to record.
 */
export interface IRecordAttemptResultArgs {
  /** The delivery and its subscription as loaded before the attempt. */
  readonly target: ISubscriptionDeliveryTarget;
  /** Token of the claim that made the attempt. */
  readonly claimToken: string;
  /** How the attempt ended. */
  readonly outcome: IAttemptOutcome;
}
