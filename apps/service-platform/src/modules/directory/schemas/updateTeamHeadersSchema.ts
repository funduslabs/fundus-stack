import { z } from "zod";

/**
 * Header parameters of `updateTeam` (PATCH /organization/teams/{id}).
 */
export const updateTeamHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
