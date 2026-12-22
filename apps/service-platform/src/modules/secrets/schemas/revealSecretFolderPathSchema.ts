import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `revealSecretFolder` (POST /secret-folders/{id}/reveal). */
export const revealSecretFolderPathSchema = z.object({
  id: idSchema,
});
