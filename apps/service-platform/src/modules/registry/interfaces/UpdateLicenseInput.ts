import type { LicensesUpdateDocument } from "../../../generated/interfaces/LicensesUpdateDocument.ts";

/**
 * What `updateLicense` changes.
 */
export interface UpdateLicenseInput {
  /** The license of the path. */
  readonly licenseId: string;
  /** The validated request document. */
  readonly document: LicensesUpdateDocument;
  /** The `If-Match` header. */
  readonly ifMatch: string;
}
