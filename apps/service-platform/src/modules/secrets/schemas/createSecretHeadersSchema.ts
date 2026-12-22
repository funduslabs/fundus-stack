import { z } from "zod";

/** Header parameters of `createSecret` (POST /secret-folders/{secretFolderId}/secrets). */
export const createSecretHeadersSchema = z.object({
  /** Makes a retry safe. */
  "idempotency-key": z.string().max(255).optional(),
});
