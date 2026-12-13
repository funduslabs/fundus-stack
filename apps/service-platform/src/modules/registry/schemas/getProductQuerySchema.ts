import { z } from "zod";

/**
 * Query parameters of `getProduct` (GET /organization/products/{id}).
 */
export const getProductQuerySchema = z.object({
  "fields[products]": z.string().optional(),
});
