import type { LicensesUpdateDocument } from "../../../generated/interfaces/LicensesUpdateDocument.ts";

/**
 * What an operator changes of a tenant's license.
 */
export interface ChangeTenantLicenseInput {
  /** The tenant, `ten_…`. */
  readonly tenantId: string;
  /** The license of the path. */
  readonly licenseId: string;
  /** The validated request document. */
  readonly document: LicensesUpdateDocument;
  /** The `If-Match` header. */
  readonly ifMatch: string;
}
