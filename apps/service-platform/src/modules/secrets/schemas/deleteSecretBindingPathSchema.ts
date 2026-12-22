import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `deleteSecretBinding` (DELETE /secret-bindings/{id}). */
export const deleteSecretBindingPathSchema = z.object({
  id: idSchema,
});
