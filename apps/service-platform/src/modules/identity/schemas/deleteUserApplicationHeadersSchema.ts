import { z } from "zod";

/**
 * Header parameters of `deleteUserApplication` (DELETE /organization/users/{userId}/authorized-applications/{id}).
 */
export const deleteUserApplicationHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource; not required, since the operation ends access.
   */
  "if-match": z.string().optional(),
});
