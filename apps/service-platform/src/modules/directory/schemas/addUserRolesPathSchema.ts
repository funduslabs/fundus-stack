import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `addUserRoles` (POST /organization/users/{id}/relationships/roles).
 */
export const addUserRolesPathSchema = z.object({
  id: idSchema,
});
