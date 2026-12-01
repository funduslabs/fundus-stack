import type { AttemptOutcome } from "./AttemptOutcome.ts";
import type { DeliveryTarget } from "./DeliveryTarget.ts";

/**
 * A delivery attempt that ended, to record.
 */
export interface AttemptResultInput {
  /** The delivery and its subscription as loaded before the attempt. */
  readonly target: DeliveryTarget;
  /** How the attempt ended. */
  readonly outcome: AttemptOutcome;
}
