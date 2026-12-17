import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getApplication` (GET /organization/applications/{id}).
 */
export const getApplicationPathSchema = z.object({
  id: idSchema,
});
