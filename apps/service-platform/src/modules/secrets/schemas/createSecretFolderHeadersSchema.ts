import { z } from "zod";

/** Header parameters of `createSecretFolder` (POST /secret-folders/{secretFolderId}/secret-folders). */
export const createSecretFolderHeadersSchema = z.object({
  /** Makes a retry safe. */
  "idempotency-key": z.string().max(255).optional(),
});
