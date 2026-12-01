import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `removeUserPermissions` (DELETE /organization/users/{id}/relationships/permissions).
 */
export const removeUserPermissionsPathSchema = z.object({
  id: idSchema,
});
