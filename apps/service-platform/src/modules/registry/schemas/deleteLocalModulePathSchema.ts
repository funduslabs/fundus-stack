import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `deleteLocalModule` (DELETE /auth/local-modules/{id}).
 */
export const deleteLocalModulePathSchema = z.object({
  id: idSchema,
});
