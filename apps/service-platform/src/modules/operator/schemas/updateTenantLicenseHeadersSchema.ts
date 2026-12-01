import { z } from "zod";

/**
 * Header parameters of `updateTenantLicense` (PATCH /tenants/{id}/licenses/{licenseId}).
 */
export const updateTenantLicenseHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
