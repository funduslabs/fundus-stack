import { z } from "zod";
import { signInsCreateAttributesSchema } from "./signInsCreateAttributesSchema.ts";

/**
 * The OpenAPI component `SignInsCreateDocument`.
 */
export const signInsCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("sign-ins"),
    attributes: signInsCreateAttributesSchema,
  }),
});
