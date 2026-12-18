import { z } from "zod";

/**
 * Header parameters of `createUserMfaFactor` (POST /organization/users/{userId}/mfa-factors).
 */
export const createUserMfaFactorHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
