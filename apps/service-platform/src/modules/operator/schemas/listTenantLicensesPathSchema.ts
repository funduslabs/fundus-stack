import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `listTenantLicenses` (GET /tenants/{id}/licenses).
 */
export const listTenantLicensesPathSchema = z.object({
  id: idSchema,
});
