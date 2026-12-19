import type { IDeletionConfirmation } from "./IDeletionConfirmation.ts";

/**
 * What a confirmation of a service did.
 */
export interface IDeletionConfirmationResult {
  /** `recorded` the first time, `repeated` when the service had confirmed before. */
  readonly kind: "recorded" | "repeated";
  /** The confirmation as it is stored. */
  readonly confirmation: IDeletionConfirmation;
}
