import { z } from "zod";
import { secretFoldersSchema } from "./secretFoldersSchema.ts";

/** The OpenAPI component `SecretFoldersDocument`. */
export const secretFoldersDocumentSchema = z.object({
  data: secretFoldersSchema,
});
