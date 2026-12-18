import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `regenerateRecoveryCodesMfaFactor` (POST /auth/mfa-factors/{id}/regenerate-recovery-codes).
 */
export const regenerateRecoveryCodesMfaFactorPathSchema = z.object({
  id: idSchema,
});
