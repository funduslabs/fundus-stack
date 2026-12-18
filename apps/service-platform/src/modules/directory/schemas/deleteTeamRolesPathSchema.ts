import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteTeamRoles` (DELETE /organization/teams/{id}/relationships/roles).
 */
export const deleteTeamRolesPathSchema = z.object({
  id: idSchema,
});
