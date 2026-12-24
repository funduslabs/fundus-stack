import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `updateDemoTenant` (PATCH /demo-tenants/{id}).
 */
export const updateDemoTenantPathSchema = z.object({
  id: idSchema,
});
