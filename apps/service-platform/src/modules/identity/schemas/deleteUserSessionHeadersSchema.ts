import { z } from "zod";

/**
 * Header parameters of `deleteUserSession` (DELETE /organization/users/{userId}/sessions/{id}).
 */
export const deleteUserSessionHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource; not required, since the operation ends access.
   */
  "if-match": z.string().optional(),
});
