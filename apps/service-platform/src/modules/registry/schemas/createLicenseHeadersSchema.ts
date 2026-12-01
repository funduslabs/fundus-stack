import { z } from "zod";

/**
 * Header parameters of `createLicense` (POST /organization/licenses).
 */
export const createLicenseHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
