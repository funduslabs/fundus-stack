import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `updateSecretSource` (PATCH /secret-sources/{id}). */
export const updateSecretSourcePathSchema = z.object({
  id: idSchema,
});
