import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `revokeServiceAccountCredential` (DELETE /organization/service-accounts/{id}/credentials/{credentialId}).
 */
export const revokeServiceAccountCredentialPathSchema = z.object({
  id: idSchema,
  credentialId: idSchema,
});
