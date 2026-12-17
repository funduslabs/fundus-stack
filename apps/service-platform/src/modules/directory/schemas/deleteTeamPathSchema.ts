import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteTeam` (DELETE /organization/teams/{id}).
 */
export const deleteTeamPathSchema = z.object({
  id: idSchema,
});
