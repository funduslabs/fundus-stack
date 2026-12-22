import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `getSecretSource` (GET /secret-sources/{id}). */
export const getSecretSourcePathSchema = z.object({
  id: idSchema,
});
