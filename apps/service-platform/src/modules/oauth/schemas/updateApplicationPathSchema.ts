import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `updateApplication` (PATCH /organization/applications/{id}).
 */
export const updateApplicationPathSchema = z.object({
  id: idSchema,
});
