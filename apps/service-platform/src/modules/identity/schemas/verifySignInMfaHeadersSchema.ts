import { z } from "zod";

/**
 * Header parameters of `verifySignInMfa` (POST /auth/sign-ins/{id}/verify-mfa).
 */
export const verifySignInMfaHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
