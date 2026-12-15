import { z } from "zod";

/**
 * Header parameters of `updateCustomerService` (PATCH /organization/customer-services/{id}).
 */
export const updateCustomerServiceHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
