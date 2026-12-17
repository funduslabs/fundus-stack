import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `removeTeamRoles` (DELETE /organization/teams/{id}/relationships/roles).
 */
export const removeTeamRolesPathSchema = z.object({
  id: idSchema,
});
