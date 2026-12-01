import { z } from "zod";

/**
 * Header parameters of `updateLicense` (PATCH /organization/licenses/{id}).
 */
export const updateLicenseHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
