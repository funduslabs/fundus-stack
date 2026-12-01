import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `listUserRoles` (GET /organization/users/{id}/relationships/roles).
 */
export const listUserRolesPathSchema = z.object({
  id: idSchema,
});
