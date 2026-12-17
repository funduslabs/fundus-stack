import { z } from "zod";

/**
 * Header parameters of `deleteCurrentSession` (DELETE /auth/sessions/current).
 */
export const deleteCurrentSessionHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource; not required, since the operation ends access.
   */
  "if-match": z.string().optional(),
});
