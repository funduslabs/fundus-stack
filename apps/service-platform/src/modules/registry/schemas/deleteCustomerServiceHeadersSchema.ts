import { z } from "zod";

/**
 * Header parameters of `deleteCustomerService` (DELETE /organization/customer-services/{id}).
 */
export const deleteCustomerServiceHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
