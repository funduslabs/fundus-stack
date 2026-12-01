import type { AttemptOutcome } from "./AttemptOutcome.ts";
import type { ProductDelivery } from "./ProductDelivery.ts";

/**
 * An attempt of a delivery to a product that ended, to record.
 */
export interface ProductAttemptResultInput {
  /** The delivery as loaded before the attempt. */
  readonly delivery: ProductDelivery;
  /** Token of the claim that made the attempt. */
  readonly claimToken: string;
  /** How the attempt ended. */
  readonly outcome: AttemptOutcome;
}
