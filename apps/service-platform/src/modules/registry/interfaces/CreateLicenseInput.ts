import type { LicensesCreateDocument } from "../../../generated/interfaces/LicensesCreateDocument.ts";

/**
 * What `createLicense` acquires.
 */
export interface CreateLicenseInput {
  /** The validated request document. */
  readonly document: LicensesCreateDocument;
}
