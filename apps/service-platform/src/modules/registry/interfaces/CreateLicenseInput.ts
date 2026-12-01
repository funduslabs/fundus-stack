import type { LicensesCreateDocument } from "../../../shared/interfaces/LicensesCreateDocument.ts";

/**
 * What `createLicense` acquires.
 */
export interface CreateLicenseInput {
  /** The validated request document. */
  readonly document: LicensesCreateDocument;
}
