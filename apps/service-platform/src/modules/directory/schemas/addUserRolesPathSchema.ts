import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `addUserRoles` (POST /organization/users/{id}/relationships/roles).
 */
export const addUserRolesPathSchema = z.object({
  id: idSchema,
});
