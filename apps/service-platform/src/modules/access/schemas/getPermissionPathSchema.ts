import { z } from "zod";
import { permissionIdSchema } from "../../../schemas/permissionIdSchema.ts";

/**
 * Path parameters of `getPermission` (GET /organization/permissions/{id}).
 */
export const getPermissionPathSchema = z.object({
  id: permissionIdSchema,
});
