import { z } from "zod";

/**
 * Query parameters of `getUserMfaRecoveryCodes` (GET /organization/users/{id}/mfa/{mfaId}/codes).
 */
export const getUserMfaRecoveryCodesQuerySchema = z.object({
  "fields[recovery-code-sets]": z.string().optional(),
});
