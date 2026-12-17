import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `updateServiceAccount` (PATCH /organization/service-accounts/{id}).
 */
export const updateServiceAccountPathSchema = z.object({
  id: idSchema,
});
