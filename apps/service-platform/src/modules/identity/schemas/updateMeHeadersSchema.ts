import { z } from "zod";

/**
 * Header parameters of `updateMe` (PATCH /auth/me).
 */
export const updateMeHeadersSchema = z.object({
  /**
   * Strong `ETag` of the user.
   */
  "if-match": z.string(),
});
