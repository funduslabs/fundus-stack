import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `getSecret` (GET /secrets/{id}). */
export const getSecretPathSchema = z.object({
  id: idSchema,
});
