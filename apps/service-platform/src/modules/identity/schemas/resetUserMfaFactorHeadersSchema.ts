import { z } from "zod";

/**
 * Header parameters of `resetUserMfaFactor` (POST /organization/users/{userId}/mfa-factors/{id}/reset).
 */
export const resetUserMfaFactorHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
