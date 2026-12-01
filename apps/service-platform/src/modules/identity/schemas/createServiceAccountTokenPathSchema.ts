import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `createServiceAccountToken` (POST /organization/service-accounts/{id}/tokens).
 */
export const createServiceAccountTokenPathSchema = z.object({
  id: idSchema,
});
