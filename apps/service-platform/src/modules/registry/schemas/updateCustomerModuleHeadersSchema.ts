import { z } from "zod";

/**
 * Header parameters of `updateCustomerModule` (PATCH /organization/customer-modules/{id}).
 */
export const updateCustomerModuleHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
