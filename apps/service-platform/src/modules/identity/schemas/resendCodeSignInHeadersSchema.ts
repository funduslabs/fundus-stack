import { z } from "zod";

/**
 * Header parameters of `resendCodeSignIn` (POST /auth/sign-ins/{id}/resend-code).
 */
export const resendCodeSignInHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
