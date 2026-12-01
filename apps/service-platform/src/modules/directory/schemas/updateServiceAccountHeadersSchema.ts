import { z } from "zod";

/**
 * Header parameters of `updateServiceAccount` (PATCH /organization/service-accounts/{id}).
 */
export const updateServiceAccountHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
