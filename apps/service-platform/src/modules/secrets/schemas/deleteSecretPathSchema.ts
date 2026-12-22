import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `deleteSecret` (DELETE /secrets/{id}). */
export const deleteSecretPathSchema = z.object({
  id: idSchema,
});
