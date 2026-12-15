import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `regenerateUserMfaRecoveryCodes` (POST /auth/mfa-factors/{id}/codes).
 */
export const regenerateUserMfaRecoveryCodesPathSchema = z.object({
  id: idSchema,
});
