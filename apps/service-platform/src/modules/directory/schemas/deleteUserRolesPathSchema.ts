import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteUserRoles` (DELETE /organization/users/{id}/relationships/roles).
 */
export const deleteUserRolesPathSchema = z.object({
  id: idSchema,
});
