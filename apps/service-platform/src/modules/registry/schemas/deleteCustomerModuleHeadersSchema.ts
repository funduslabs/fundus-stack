import { z } from "zod";

/**
 * Header parameters of `deleteCustomerModule` (DELETE /organization/customer-modules/{id}).
 */
export const deleteCustomerModuleHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
