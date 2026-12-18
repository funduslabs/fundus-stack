import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteTeamMembers` (DELETE /organization/teams/{id}/relationships/members).
 */
export const deleteTeamMembersPathSchema = z.object({
  id: idSchema,
});
