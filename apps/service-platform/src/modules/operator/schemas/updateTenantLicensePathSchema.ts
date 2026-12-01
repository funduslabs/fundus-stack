import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `updateTenantLicense` (PATCH /tenants/{id}/licenses/{licenseId}).
 */
export const updateTenantLicensePathSchema = z.object({
  id: idSchema,
  licenseId: idSchema,
});
