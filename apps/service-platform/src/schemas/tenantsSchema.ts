import { z } from "zod";
import { idSchema } from "./idSchema.ts";
import { tenantsAttributesSchema } from "./tenantsAttributesSchema.ts";

/**
 * The OpenAPI component `Tenants`.
 */
export const tenantsSchema = z.object({
  type: z.literal("tenants"),
  id: idSchema,
  attributes: tenantsAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
