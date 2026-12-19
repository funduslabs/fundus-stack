import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { identityProvidersAttributesSchema } from "./identityProvidersAttributesSchema.ts";

/**
 * The OpenAPI component `IdentityProviders`.
 */
export const identityProvidersSchema = z.object({
  type: z.literal("identity-providers"),
  id: idSchema,
  attributes: identityProvidersAttributesSchema,
  links: z
    .object({
      self: z.string().optional(),
    })
    .optional(),
});
