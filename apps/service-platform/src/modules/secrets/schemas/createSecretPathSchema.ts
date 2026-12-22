import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `createSecret` (POST /secret-folders/{secretFolderId}/secrets). */
export const createSecretPathSchema = z.object({
  secretFolderId: idSchema,
});
