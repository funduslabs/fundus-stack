import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `createTenantLicense` (POST /tenants/{id}/licenses).
 */
export const createTenantLicensePathSchema = z.object({
  id: idSchema,
});
