import { z } from "zod";

/** The OpenAPI component `SecretFoldersCreateDocument`. */
export const secretFoldersCreateDocumentSchema = z.object({
  data: z.strictObject({
    type: z.literal("secret-folders"),
    attributes: z.strictObject({
      /** One segment of the path. */
      name: z
        .string()
        .min(1)
        .max(100)
        .regex(/^(?!\.{1,2}$)[A-Za-z0-9_.-]+$/u),
    }),
  }),
});
