import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `listTeamMembers` (GET /organization/teams/{id}/relationships/members).
 */
export const listTeamMembersPathSchema = z.object({
  id: idSchema,
});
