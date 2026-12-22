import { z } from "zod";
import { configurationUrlSchema } from "./configurationUrlSchema.ts";

/** The OpenAPI component `SecretSourcesCreateDocument`. */
export const secretSourcesCreateDocumentSchema = z.object({
  data: z.strictObject({
    type: z.literal("secret-sources"),
    attributes: z.strictObject({
      slug: z
        .string()
        .max(63)
        .regex(/^[a-z][a-z0-9]*(?:-[a-z0-9]+)*$/u, "Use lower-case words joined by hyphens."),
      name: z.string().min(1).max(100),
      url: z.url().max(2048),
      isMtlsEnabled: z.boolean().optional(),
      configurationUrl: configurationUrlSchema.nullable().optional(),
    }),
  }),
});
