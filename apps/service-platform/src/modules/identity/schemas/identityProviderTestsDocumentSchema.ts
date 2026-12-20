import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { identityProviderTestsAttributesSchema } from "./identityProviderTestsAttributesSchema.ts";

/**
 * The OpenAPI component `IdentityProviderTestsDocument`.
 */
export const identityProviderTestsDocumentSchema = z.object({
  data: z.object({
    type: z.literal("identity-provider-tests"),
    id: idSchema,
    attributes: identityProviderTestsAttributesSchema,
    links: z.object({ self: z.string().optional() }).optional(),
  }),
});
