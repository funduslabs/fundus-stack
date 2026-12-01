import { z } from "zod";
import { productsAttributesSchema } from "./productsAttributesSchema.ts";
import { toOneSchema } from "../../../shared/schemas/toOneSchema.ts";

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
  relationships: z
    .object({
      /**
       * Links to `licenses`.
       */
      license: toOneSchema.optional(),
    })
    .optional(),
});
