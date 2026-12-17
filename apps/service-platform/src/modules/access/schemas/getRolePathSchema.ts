import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getRole` (GET /organization/roles/{id}).
 */
export const getRolePathSchema = z.object({
  id: idSchema,
});
