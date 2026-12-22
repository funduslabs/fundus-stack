import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `createSecretFolderGrant` (POST /secret-folders/{secretFolderId}/secret-folder-grants). */
export const createSecretFolderGrantPathSchema = z.object({
  secretFolderId: idSchema,
});
