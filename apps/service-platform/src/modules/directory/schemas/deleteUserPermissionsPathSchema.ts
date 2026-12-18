import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteUserPermissions` (DELETE /organization/users/{id}/relationships/permissions).
 */
export const deleteUserPermissionsPathSchema = z.object({
  id: idSchema,
});
