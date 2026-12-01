import { z } from "zod";

/**
 * Header parameters of `updateUser` (PATCH /organization/users/{id}).
 */
export const updateUserHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
