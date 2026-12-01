import { z } from "zod";

/**
 * Query parameters of `getTeam` (GET /organization/teams/{id}).
 */
export const getTeamQuerySchema = z.object({
  /**
   * Relationships: `members`, `parent`, `subteams`, `roles`, `permissions`.
   */
  include: z.string().optional(),
  "fields[teams]": z.string().optional(),
});
