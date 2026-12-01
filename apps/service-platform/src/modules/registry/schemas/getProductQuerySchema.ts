import { z } from "zod";

/**
 * Query parameters of `getProduct` (GET /organization/products/{id}).
 */
export const getProductQuerySchema = z.object({
  /**
   * Relationships: `license`.
   */
  include: z.string().optional(),
  "fields[products]": z.string().optional(),
});
