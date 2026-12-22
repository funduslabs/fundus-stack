import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `listSecretFolderSubfolders` (GET /secret-folders/{secretFolderId}/secret-folders). */
export const listSecretFolderSubfoldersPathSchema = z.object({
  secretFolderId: idSchema,
});
