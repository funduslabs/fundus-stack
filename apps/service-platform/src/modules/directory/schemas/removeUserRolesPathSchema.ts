import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `removeUserRoles` (DELETE /organization/users/{id}/relationships/roles).
 */
export const removeUserRolesPathSchema = z.object({
  id: idSchema,
});
