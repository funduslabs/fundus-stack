import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getTeam` (GET /organization/teams/{id}).
 */
export const getTeamPathSchema = z.object({
  id: idSchema,
});
