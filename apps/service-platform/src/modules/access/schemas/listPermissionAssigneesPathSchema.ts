import { z } from "zod";
import { permissionIdSchema } from "../../../shared/schemas/permissionIdSchema.ts";

/**
 * Path parameters of `listPermissionAssignees` (GET /organization/permissions/{id}/relationships/assignees).
 */
export const listPermissionAssigneesPathSchema = z.object({
  id: permissionIdSchema,
});
