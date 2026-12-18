import { z } from "zod";

/**
 * Header parameters of `verifyUserMfaFactor` (POST /organization/users/{userId}/mfa-factors/{id}/verify).
 */
export const verifyUserMfaFactorHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
