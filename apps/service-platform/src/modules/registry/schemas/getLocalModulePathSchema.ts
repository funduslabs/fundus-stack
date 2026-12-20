import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getLocalModule` (GET /auth/local-modules/{id}).
 */
export const getLocalModulePathSchema = z.object({
  id: idSchema,
});
