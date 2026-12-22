import { z } from "zod";

/** Header parameters of `deleteSecretFolder` (DELETE /secret-folders/{id}). */
export const deleteSecretFolderHeadersSchema = z.object({
  /** Strong `ETag` of the resource. */
  "if-match": z.string(),
});
