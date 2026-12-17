import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `updateRole` (PATCH /organization/roles/{id}).
 */
export const updateRolePathSchema = z.object({
  id: idSchema,
});
