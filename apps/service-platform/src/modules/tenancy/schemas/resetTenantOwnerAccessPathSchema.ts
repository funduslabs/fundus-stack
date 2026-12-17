import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `resetTenantOwnerAccess` (POST /tenants/{id}/reset-owner-access).
 */
export const resetTenantOwnerAccessPathSchema = z.object({
  id: idSchema,
});
