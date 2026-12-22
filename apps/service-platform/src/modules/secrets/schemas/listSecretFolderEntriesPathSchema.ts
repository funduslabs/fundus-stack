import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `listSecretFolderEntries` (GET /secret-folders/{secretFolderId}/secret-entries). */
export const listSecretFolderEntriesPathSchema = z.object({
  secretFolderId: idSchema,
});
