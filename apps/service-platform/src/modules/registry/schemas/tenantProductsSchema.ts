import { z } from "zod";
import { tenantProductsAttributesSchema } from "./tenantProductsAttributesSchema.ts";

/**
 * The OpenAPI component `TenantProducts`.
 */
export const tenantProductsSchema = z.object({
  type: z.literal("products"),
  /**
   * The product slug.
   */
  id: z.string(),
  attributes: tenantProductsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
