import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getServiceAccount` (GET /organization/service-accounts/{id}).
 */
export const getServiceAccountPathSchema = z.object({
  id: idSchema,
});
