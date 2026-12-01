import { z } from "zod";

/**
 * Header parameters of `createTenantLicense` (POST /tenants/{id}/licenses).
 */
export const createTenantLicenseHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
