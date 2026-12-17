import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `addUserPermissions` (POST /organization/users/{id}/relationships/permissions).
 */
export const addUserPermissionsPathSchema = z.object({
  id: idSchema,
});
