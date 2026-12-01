import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `listRoleAssignees` (GET /organization/roles/{id}/relationships/assignees).
 */
export const listRoleAssigneesPathSchema = z.object({
  id: idSchema,
});
