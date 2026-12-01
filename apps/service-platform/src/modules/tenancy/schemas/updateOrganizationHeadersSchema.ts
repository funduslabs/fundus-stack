import { z } from "zod";

/**
 * Header parameters of `updateOrganization` (PATCH /organization).
 */
export const updateOrganizationHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
