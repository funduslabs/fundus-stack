import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `createServiceAccountCredential` (POST /organization/service-accounts/{id}/credentials).
 */
export const createServiceAccountCredentialPathSchema = z.object({
  id: idSchema,
});
