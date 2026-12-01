import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `updateTenant` (PATCH /tenants/{id}).
 */
export const updateTenantPathSchema = z.object({
  id: idSchema,
});
