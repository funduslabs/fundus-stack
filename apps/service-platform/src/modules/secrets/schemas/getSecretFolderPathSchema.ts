import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `getSecretFolder` (GET /secret-folders/{id}). */
export const getSecretFolderPathSchema = z.object({
  id: idSchema,
});
