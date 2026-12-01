import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `addTeamRoles` (POST /organization/teams/{id}/relationships/roles).
 */
export const addTeamRolesPathSchema = z.object({
  id: idSchema,
});
