import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `listSecretFolderSecrets` (GET /secret-folders/{secretFolderId}/secrets). */
export const listSecretFolderSecretsPathSchema = z.object({
  secretFolderId: idSchema,
});
