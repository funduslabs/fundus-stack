import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `getSecretFolderGrant` (GET /secret-folders/{secretFolderId}/secret-folder-grants/{id}). */
export const getSecretFolderGrantPathSchema = z.object({
  secretFolderId: idSchema,
  id: idSchema,
});
