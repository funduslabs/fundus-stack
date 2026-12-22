import { z } from "zod";

/** Header parameters of `importSecretFolder` (POST /secret-folders/{id}/import). */
export const importSecretFolderHeadersSchema = z.object({
  /** Makes a retry safe. */
  "idempotency-key": z.string().max(255).optional(),
});
