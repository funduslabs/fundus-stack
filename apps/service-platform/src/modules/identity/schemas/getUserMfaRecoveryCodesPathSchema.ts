import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getUserMfaRecoveryCodes` (GET /organization/users/{id}/mfa/{mfaId}/codes).
 */
export const getUserMfaRecoveryCodesPathSchema = z.object({
  id: idSchema,
  mfaId: idSchema,
});
