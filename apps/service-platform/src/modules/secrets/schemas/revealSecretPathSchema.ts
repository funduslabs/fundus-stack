import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `revealSecret` (POST /secrets/{id}/reveal). */
export const revealSecretPathSchema = z.object({
  id: idSchema,
});
