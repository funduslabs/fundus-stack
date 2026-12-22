import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `updateSecret` (PATCH /secrets/{id}). */
export const updateSecretPathSchema = z.object({
  id: idSchema,
});
