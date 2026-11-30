import type { LicensesCreateDocument } from "../../../generated/interfaces/LicensesCreateDocument.ts";

/**
 * What `POST /tenants/{id}/licenses` asks for.
 */
export interface CreateTenantLicenseInput {
  /** The tenant of the path, `ten_…`. */
  readonly tenantId: string;
  /** The validated request document. */
  readonly document: LicensesCreateDocument;
}
