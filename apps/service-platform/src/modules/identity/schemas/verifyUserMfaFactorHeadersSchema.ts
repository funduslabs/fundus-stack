import { z } from "zod";

/**
 * Header parameters of `verifyUserMfaFactor` (POST /organization/users/{id}/mfa/{mfaId}/verify).
 */
export const verifyUserMfaFactorHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
