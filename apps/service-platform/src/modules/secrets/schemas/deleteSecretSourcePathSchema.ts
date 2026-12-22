import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `deleteSecretSource` (DELETE /secret-sources/{id}). */
export const deleteSecretSourcePathSchema = z.object({
  id: idSchema,
});
