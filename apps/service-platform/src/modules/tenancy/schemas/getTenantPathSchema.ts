import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getTenant` (GET /tenants/{id}).
 */
export const getTenantPathSchema = z.object({
  id: idSchema,
});
