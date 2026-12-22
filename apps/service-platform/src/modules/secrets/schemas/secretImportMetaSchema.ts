import { z } from "zod";

/** The OpenAPI component `SecretImportMeta`: what became of each name in the file. */
export const secretImportMetaSchema = z.object({
  created: z.array(z.string()),
  replaced: z.array(z.string()),
  skipped: z.array(z.string()),
});
