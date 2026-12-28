import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `moveMembersTeam` (POST /organization/teams/{id}/move-members).
 */
export const moveTeamMembersPathSchema = z.object({
  id: idSchema,
});
