import type { LicenseStatus } from "./LicenseStatus.ts";
import type { LicenseTransitionInput } from "./LicenseTransitionInput.ts";

/**
 * What `operatorStatusTransitionOf` decides on: the request and the status
 * the license shows now.
 */
export interface StatusTransitionInput extends LicenseTransitionInput {
  /** The status the license shows at the moment of the change. */
  readonly current: LicenseStatus;
}
