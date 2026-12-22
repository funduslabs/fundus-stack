import { z } from "zod";

/** Header parameters of `createSecretFolderGrant` (POST /secret-folders/{secretFolderId}/secret-folder-grants). */
export const createSecretFolderGrantHeadersSchema = z.object({
  /** Makes a retry safe. */
  "idempotency-key": z.string().max(255).optional(),
});
