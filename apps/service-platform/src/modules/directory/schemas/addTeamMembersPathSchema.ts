import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `addTeamMembers` (POST /organization/teams/{id}/relationships/members).
 */
export const addTeamMembersPathSchema = z.object({
  id: idSchema,
});
