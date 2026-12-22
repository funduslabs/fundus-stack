import { z } from "zod";
import { secretFolderGrantsSchema } from "./secretFolderGrantsSchema.ts";

/** The OpenAPI component `SecretFolderGrantsDocument`. */
export const secretFolderGrantsDocumentSchema = z.object({
  data: secretFolderGrantsSchema,
});
