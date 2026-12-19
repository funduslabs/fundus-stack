import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { signInMethodsAttributesSchema } from "./signInMethodsAttributesSchema.ts";

/**
 * The OpenAPI component `SignInMethodsDocument`.
 */
export const signInMethodsDocumentSchema = z.object({
  data: z.object({
    type: z.literal("sign-in-methods"),
    id: idSchema,
    attributes: signInMethodsAttributesSchema,
    links: z.object({ self: z.string().optional() }).optional(),
  }),
});
