import { z } from "zod";

/**
 * Header parameters of `deleteRole` (DELETE /organization/roles/{id}).
 */
export const deleteRoleHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
