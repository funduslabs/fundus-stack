import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `deleteSecretFolder` (DELETE /secret-folders/{id}). */
export const deleteSecretFolderPathSchema = z.object({
  id: idSchema,
});
