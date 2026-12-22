import { z } from "zod";
import { ENV_FILE_MAX_BYTES } from "../constants/ENV_FILE_MAX_BYTES.ts";

/** The OpenAPI component `SecretFoldersImportDocument`: a `.env` file. No message ever repeats its content. */
export const secretFoldersImportDocumentSchema = z.object({
  data: z.strictObject({
    type: z.literal("secret-folders"),
    attributes: z.strictObject({
      /** The content of the file. */
      content: z
        .string("The content must be text.")
        .refine((content) => Buffer.byteLength(content, "utf8") <= ENV_FILE_MAX_BYTES, "At most 1 MiB."),
      /** Whether a secret the folder already has gets the new value; it is left alone by default. */
      shouldReplace: z.boolean().optional(),
    }),
  }),
});
