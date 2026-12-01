import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `updateLicense` (PATCH /organization/licenses/{id}).
 */
export const updateLicensePathSchema = z.object({
  id: idSchema,
});
