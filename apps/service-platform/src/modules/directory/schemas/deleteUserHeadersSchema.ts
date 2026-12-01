import { z } from "zod";

/**
 * Header parameters of `deleteUser` (DELETE /organization/users/{id}).
 */
export const deleteUserHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
