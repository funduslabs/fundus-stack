import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `deleteSecretFolderGrant` (DELETE /secret-folders/{secretFolderId}/secret-folder-grants/{id}). */
export const deleteSecretFolderGrantPathSchema = z.object({
  secretFolderId: idSchema,
  id: idSchema,
});
