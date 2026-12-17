import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `updateTeam` (PATCH /organization/teams/{id}).
 */
export const updateTeamPathSchema = z.object({
  id: idSchema,
});
