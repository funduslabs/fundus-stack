import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `listUserPermissions` (GET /organization/users/{id}/relationships/permissions).
 */
export const listUserPermissionsPathSchema = z.object({
  id: idSchema,
});
