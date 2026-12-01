import type { LicensesCreateDocument } from "../../../generated/interfaces/LicensesCreateDocument.ts";

/**
 * What an operator gives a tenant.
 */
export interface GiveTenantLicenseInput {
  /** The tenant, `ten_…`; it exists. */
  readonly tenantId: string;
  /** The validated request document. */
  readonly document: LicensesCreateDocument;
}
