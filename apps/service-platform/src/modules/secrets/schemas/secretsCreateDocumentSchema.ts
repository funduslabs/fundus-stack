import { z } from "zod";
import { secretDescriptionSchema } from "./secretDescriptionSchema.ts";
import { secretNameSchema } from "./secretNameSchema.ts";
import { secretValueSchema } from "./secretValueSchema.ts";

/** The OpenAPI component `SecretsCreateDocument`. */
export const secretsCreateDocumentSchema = z.object({
  data: z.strictObject({
    type: z.literal("secrets"),
    attributes: z.strictObject({
      name: secretNameSchema,
      value: secretValueSchema,
      description: secretDescriptionSchema.optional(),
    }),
  }),
});
