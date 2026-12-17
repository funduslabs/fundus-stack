import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `listTeamRoles` (GET /organization/teams/{id}/relationships/roles).
 */
export const listTeamRolesPathSchema = z.object({
  id: idSchema,
});
