import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `updateTeam` (PATCH /organization/teams/{id}).
 */
export const updateTeamPathSchema = z.object({
  id: idSchema,
});
