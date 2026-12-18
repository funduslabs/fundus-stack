import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `createServiceAccountCredential` (POST /organization/service-accounts/{serviceAccountId}/service-account-credentials).
 */
export const createServiceAccountCredentialPathSchema = z.object({
  serviceAccountId: idSchema,
});
