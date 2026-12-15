import { z } from "zod";

/**
 * Query parameters of `getCustomerModule` (GET /organization/customer-modules/{id}).
 */
export const getCustomerModuleQuerySchema = z.object({
  "fields[customer-modules]": z.string().optional(),
});
