import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { toOneSchema } from "../../../schemas/toOneSchema.ts";
import { secretBindingsAttributesSchema } from "./secretBindingsAttributesSchema.ts";

/** The OpenAPI component `SecretBindings`. */
export const secretBindingsSchema = z.object({
  type: z.literal("secret-bindings"),
  id: idSchema,
  attributes: secretBindingsAttributesSchema,
  relationships: z
    .object({
      /** The service account that uses the secret. */
      consumer: toOneSchema.optional(),
      folder: toOneSchema.optional(),
      secret: toOneSchema.optional(),
    })
    .optional(),
  links: z.object({ self: z.string().optional() }).optional(),
});
