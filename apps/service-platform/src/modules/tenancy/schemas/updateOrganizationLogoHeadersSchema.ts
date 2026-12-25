import { z } from "zod";

/**
 * Header parameters of `updateOrganizationLogo` (`PATCH /organization/logo`).
 */
export const updateOrganizationLogoHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
