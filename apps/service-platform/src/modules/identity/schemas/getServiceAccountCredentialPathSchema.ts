import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getServiceAccountCredential` (GET /organization/service-accounts/{id}/credentials/{credentialId}).
 */
export const getServiceAccountCredentialPathSchema = z.object({
  id: idSchema,
  credentialId: idSchema,
});
