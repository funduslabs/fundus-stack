import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `removeTeamMembers` (DELETE /organization/teams/{id}/relationships/members).
 */
export const removeTeamMembersPathSchema = z.object({
  id: idSchema,
});
