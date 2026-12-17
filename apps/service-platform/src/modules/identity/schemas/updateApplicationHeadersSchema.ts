import { z } from "zod";

/**
 * Header parameters of `updateApplication` (PATCH /organization/applications/{id}).
 */
export const updateApplicationHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
