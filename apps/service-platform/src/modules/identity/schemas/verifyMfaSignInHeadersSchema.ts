import { z } from "zod";

/**
 * Header parameters of `verifyMfaSignIn` (POST /auth/sign-ins/{id}/verify-mfa).
 */
export const verifyMfaSignInHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
