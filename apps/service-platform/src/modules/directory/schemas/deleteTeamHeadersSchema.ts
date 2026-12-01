import { z } from "zod";

/**
 * Header parameters of `deleteTeam` (DELETE /organization/teams/{id}).
 */
export const deleteTeamHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
