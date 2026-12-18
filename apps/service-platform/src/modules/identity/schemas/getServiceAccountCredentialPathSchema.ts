import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getServiceAccountCredential` (GET /organization/service-accounts/{serviceAccountId}/service-account-credentials/{id}).
 */
export const getServiceAccountCredentialPathSchema = z.object({
  serviceAccountId: idSchema,
  id: idSchema,
});
