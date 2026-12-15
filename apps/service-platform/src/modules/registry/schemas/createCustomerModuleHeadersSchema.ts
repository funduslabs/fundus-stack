import { z } from "zod";

/**
 * Header parameters of `createCustomerModule` (POST /organization/customer-modules).
 */
export const createCustomerModuleHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
