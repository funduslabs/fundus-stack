import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `deleteServiceAccountCredential` (DELETE /organization/service-accounts/{serviceAccountId}/service-account-credentials/{id}).
 */
export const deleteServiceAccountCredentialPathSchema = z.object({
  serviceAccountId: idSchema,
  id: idSchema,
});
