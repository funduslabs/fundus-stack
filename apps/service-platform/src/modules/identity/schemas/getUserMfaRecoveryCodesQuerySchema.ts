import { z } from "zod";

/**
 * Query parameters of `getUserMfaRecoveryCodes` (GET /auth/mfa-factors/{id}/recovery-codes).
 */
export const getUserMfaRecoveryCodesQuerySchema = z.object({
  "fields[recovery-code-sets]": z.string().optional(),
});
