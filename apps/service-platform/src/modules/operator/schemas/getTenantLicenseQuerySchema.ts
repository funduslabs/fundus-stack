import { z } from "zod";

/**
 * Query parameters of `getTenantLicense` (GET /tenants/{id}/licenses/{licenseId}).
 */
export const getTenantLicenseQuerySchema = z.object({
  /**
   * Relationships: `product`.
   */
  include: z.string().optional(),
  "fields[licenses]": z.string().optional(),
});
