import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `regenerateUserMfaRecoveryCodes` (POST /organization/users/{id}/mfa/{mfaId}/codes).
 */
export const regenerateUserMfaRecoveryCodesPathSchema = z.object({
  id: idSchema,
  mfaId: idSchema,
});
