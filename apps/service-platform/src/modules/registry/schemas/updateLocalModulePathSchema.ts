import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `updateLocalModule` (PATCH /auth/local-modules/{id}).
 */
export const updateLocalModulePathSchema = z.object({
  id: idSchema,
});
