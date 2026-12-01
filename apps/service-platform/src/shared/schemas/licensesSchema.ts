import { z } from "zod";
import { idSchema } from "./idSchema.ts";
import { licensesAttributesSchema } from "./licensesAttributesSchema.ts";
import { toOneSchema } from "./toOneSchema.ts";

/**
 * The OpenAPI component `Licenses`.
 */
export const licensesSchema = z.object({
  type: z.literal("licenses"),
  id: idSchema,
  attributes: licensesAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
  relationships: z
    .object({
      /**
       * Links to `organizations` (operators: `tenants`, same id).
       */
      organization: toOneSchema.optional(),
      /**
       * Links to `products`.
       */
      product: toOneSchema.optional(),
      /**
       * Links to `users`, `service-accounts`.
       */
      acquiredBy: toOneSchema.optional(),
    })
    .optional(),
});
