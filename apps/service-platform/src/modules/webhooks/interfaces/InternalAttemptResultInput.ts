import type { AttemptOutcome } from "./AttemptOutcome.ts";
import type { DeliveryToInternalSubscriberInput } from "./DeliveryToInternalSubscriberInput.ts";

/**
 * An attempt of a delivery to an internal subscriber that ended, to record.
 */
export interface InternalAttemptResultInput extends DeliveryToInternalSubscriberInput {
  /** How the attempt ended. */
  readonly outcome: AttemptOutcome;
}
