import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteRole` (DELETE /organization/roles/{id}).
 */
export const deleteRolePathSchema = z.object({
  id: idSchema,
});
