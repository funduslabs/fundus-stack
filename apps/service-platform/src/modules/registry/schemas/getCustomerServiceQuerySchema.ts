import { z } from "zod";

/**
 * Query parameters of `getCustomerService` (GET /organization/customer-services/{id}).
 */
export const getCustomerServiceQuerySchema = z.object({
  "fields[customer-services]": z.string().optional(),
});
