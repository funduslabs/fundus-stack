import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { secretDescriptionSchema } from "./secretDescriptionSchema.ts";
import { secretValueSchema } from "./secretValueSchema.ts";

/** The OpenAPI component `SecretsUpdateDocument`. */
export const secretsUpdateDocumentSchema = z.object({
  data: z.strictObject({
    type: z.literal("secrets"),
    id: idSchema,
    attributes: z.strictObject({
      value: secretValueSchema.optional(),
      description: secretDescriptionSchema.optional(),
    }),
  }),
});
