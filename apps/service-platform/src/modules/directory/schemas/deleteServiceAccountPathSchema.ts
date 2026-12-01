import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `deleteServiceAccount` (DELETE /organization/service-accounts/{id}).
 */
export const deleteServiceAccountPathSchema = z.object({
  id: idSchema,
});
