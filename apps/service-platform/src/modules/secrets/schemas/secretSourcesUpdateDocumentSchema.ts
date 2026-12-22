import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";
import { configurationUrlSchema } from "./configurationUrlSchema.ts";

/** The OpenAPI component `SecretSourcesUpdateDocument`. */
export const secretSourcesUpdateDocumentSchema = z.object({
  data: z.strictObject({
    type: z.literal("secret-sources"),
    id: idSchema,
    attributes: z.strictObject({
      name: z.string().min(1).max(100).optional(),
      url: z.url().max(2048).optional(),
      isMtlsEnabled: z.boolean().optional(),
      configurationUrl: configurationUrlSchema.nullable().optional(),
    }),
  }),
});
