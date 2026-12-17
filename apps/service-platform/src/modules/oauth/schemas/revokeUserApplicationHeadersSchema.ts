import { z } from "zod";

/**
 * Header parameters of `revokeUserApplication` (DELETE /organization/users/{id}/applications/{applicationId}).
 */
export const revokeUserApplicationHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource; not required, since the operation ends access.
   */
  "if-match": z.string().optional(),
});
