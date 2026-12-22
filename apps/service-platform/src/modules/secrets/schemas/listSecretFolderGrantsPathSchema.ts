import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `listSecretFolderGrants` (GET /secret-folders/{secretFolderId}/secret-folder-grants). */
export const listSecretFolderGrantsPathSchema = z.object({
  secretFolderId: idSchema,
});
