import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `getUserMfaRecoveryCodes` (GET /auth/mfa-factors/{id}/recovery-codes).
 */
export const getUserMfaRecoveryCodesPathSchema = z.object({
  id: idSchema,
});
