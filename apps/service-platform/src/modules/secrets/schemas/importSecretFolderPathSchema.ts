import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `importSecretFolder` (POST /secret-folders/{id}/import). */
export const importSecretFolderPathSchema = z.object({
  id: idSchema,
});
