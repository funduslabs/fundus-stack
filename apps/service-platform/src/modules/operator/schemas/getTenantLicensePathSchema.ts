import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getTenantLicense` (GET /tenants/{id}/licenses/{licenseId}).
 */
export const getTenantLicensePathSchema = z.object({
  id: idSchema,
  licenseId: idSchema,
});
