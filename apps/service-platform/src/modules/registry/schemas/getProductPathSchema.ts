import { z } from "zod";

/**
 * Path parameters of `getProduct` (GET /organization/products/{id}).
 */
export const getProductPathSchema = z.object({
  /**
   * Product slug.
   */
  id: z.string(),
});
