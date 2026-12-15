import { z } from "zod";

/**
 * Header parameters of `createCustomerService` (POST /organization/customer-services).
 */
export const createCustomerServiceHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
