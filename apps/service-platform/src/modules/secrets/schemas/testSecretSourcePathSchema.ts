import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/** Path parameters of `testSecretSource` (POST /secret-sources/{id}/test). */
export const testSecretSourcePathSchema = z.object({
  id: idSchema,
});
