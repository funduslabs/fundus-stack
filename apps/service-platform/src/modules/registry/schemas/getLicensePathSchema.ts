import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getLicense` (GET /organization/licenses/{id}).
 */
export const getLicensePathSchema = z.object({
  id: idSchema,
});
