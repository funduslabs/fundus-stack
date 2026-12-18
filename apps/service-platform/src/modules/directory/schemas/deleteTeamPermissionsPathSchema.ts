import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteTeamPermissions` (DELETE /organization/teams/{id}/relationships/permissions).
 */
export const deleteTeamPermissionsPathSchema = z.object({
  id: idSchema,
});
