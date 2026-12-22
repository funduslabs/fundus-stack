import { z } from "zod";

/** Header parameters of `deleteSecretFolderGrant` (DELETE /secret-folders/{secretFolderId}/secret-folder-grants/{id}). */
export const deleteSecretFolderGrantHeadersSchema = z.object({
  /** Strong `ETag` of the resource; checked when sent. */
  "if-match": z.string().optional(),
});
