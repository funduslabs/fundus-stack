import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `createSecretFolder` (POST /secret-folders/{secretFolderId}/secret-folders). */
export const createSecretFolderPathSchema = z.object({
  secretFolderId: idSchema,
});
