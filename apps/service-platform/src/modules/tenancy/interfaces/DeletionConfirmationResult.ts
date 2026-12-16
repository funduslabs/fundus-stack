import type { DeletionConfirmation } from "./DeletionConfirmation.ts";

/**
 * What a confirmation of a service did.
 */
export interface DeletionConfirmationResult {
  /** `recorded` the first time, `repeated` when the service had confirmed before. */
  readonly kind: "recorded" | "repeated";
  /** The confirmation as it is stored. */
  readonly confirmation: DeletionConfirmation;
}
