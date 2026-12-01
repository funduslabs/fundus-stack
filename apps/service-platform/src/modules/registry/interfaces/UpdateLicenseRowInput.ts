import type { LicenseChanges } from "./LicenseChanges.ts";

/**
 * What `updateLicenseRow` writes.
 */
export interface UpdateLicenseRowInput {
  /** The license. */
  readonly licenseId: string;
  /** The new values. */
  readonly changes: LicenseChanges;
}
