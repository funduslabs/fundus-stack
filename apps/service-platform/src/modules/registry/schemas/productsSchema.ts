import { z } from "zod";
import { productsAttributesSchema } from "./productsAttributesSchema.ts";

/**
 * The OpenAPI component `Products`.
 */
export const productsSchema = z.object({
  type: z.literal("products"),
  /**
   * The product slug.
   */
  id: z.string(),
  attributes: productsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
