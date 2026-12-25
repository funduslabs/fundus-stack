import { z } from "zod";

/**
 * Header parameters of `updateTourChoice` (`PATCH /auth/me/tour-choice`).
 */
export const updateTourChoiceHeadersSchema = z.object({
  /**
   * Strong `ETag` of the choice.
   */
  "if-match": z.string(),
});
