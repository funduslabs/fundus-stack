import { z } from "zod";

/**
 * Header parameters of `updateRole` (PATCH /organization/roles/{id}).
 */
export const updateRoleHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
