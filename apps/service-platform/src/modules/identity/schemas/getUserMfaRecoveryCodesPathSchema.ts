import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getUserMfaRecoveryCodes` (GET /auth/mfa-factors/{id}/codes).
 */
export const getUserMfaRecoveryCodesPathSchema = z.object({
  id: idSchema,
});
