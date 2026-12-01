import { z } from "zod";

/**
 * Header parameters of `deleteServiceAccount` (DELETE /organization/service-accounts/{id}).
 */
export const deleteServiceAccountHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
