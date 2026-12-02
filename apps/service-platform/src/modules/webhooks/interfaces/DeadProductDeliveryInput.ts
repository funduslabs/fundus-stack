import type { DeadDeliveryInput } from "./DeadDeliveryInput.ts";

/**
 * A delivery to a product that gets no attempt, and why, under the claim
 * that decided it.
 */
export interface DeadProductDeliveryInput extends DeadDeliveryInput {
  /** Token of the claim; nothing changes when another claim holds the delivery. */
  readonly claimToken: string;
}
