import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `addTeamRoles` (POST /organization/teams/{id}/relationships/roles).
 */
export const addTeamRolesPathSchema = z.object({
  id: idSchema,
});
