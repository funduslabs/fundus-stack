import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getDemoTenant` (GET /demo-tenants/{id}).
 */
export const getDemoTenantPathSchema = z.object({
  id: idSchema,
});
