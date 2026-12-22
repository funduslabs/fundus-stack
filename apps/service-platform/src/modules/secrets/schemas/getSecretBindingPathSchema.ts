import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `getSecretBinding` (GET /secret-bindings/{id}). */
export const getSecretBindingPathSchema = z.object({
  id: idSchema,
});
