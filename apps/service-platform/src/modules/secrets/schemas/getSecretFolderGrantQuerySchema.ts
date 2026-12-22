import { z } from "zod";

/** Query parameters of `getSecretFolderGrant` (GET /secret-folders/{secretFolderId}/secret-folder-grants/{id}). */
export const getSecretFolderGrantQuerySchema = z.object({
  /** The attributes of `secret-folder-grants` to return. */
  "fields[secret-folder-grants]": z.string().optional(),
});
