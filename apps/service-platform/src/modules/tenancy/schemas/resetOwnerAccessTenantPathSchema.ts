import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `resetOwnerAccessTenant` (POST /tenants/{id}/reset-owner-access).
 */
export const resetOwnerAccessTenantPathSchema = z.object({
  id: idSchema,
});
