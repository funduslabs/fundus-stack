import type { LicensesCreateDocument } from "../../../shared/interfaces/LicensesCreateDocument.ts";

/**
 * What an operator gives a tenant.
 */
export interface GiveTenantLicenseInput {
  /** The tenant, `ten_…`; it exists. */
  readonly tenantId: string;
  /** The validated request document. */
  readonly document: LicensesCreateDocument;
}
