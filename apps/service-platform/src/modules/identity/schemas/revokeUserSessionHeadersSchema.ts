import { z } from "zod";

/**
 * Header parameters of `revokeUserSession` (DELETE /organization/users/{id}/sessions/{sessionId}).
 */
export const revokeUserSessionHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource; not required, since the operation ends access.
   */
  "if-match": z.string().optional(),
});
