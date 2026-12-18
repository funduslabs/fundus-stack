import { z } from "zod";

/**
 * Header parameters of `verifyEmailCodeSignIn` (POST /auth/sign-ins/{id}/verify-email-code).
 */
export const verifyEmailCodeSignInHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
