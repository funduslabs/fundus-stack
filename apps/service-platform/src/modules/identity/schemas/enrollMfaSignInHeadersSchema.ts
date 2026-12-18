import { z } from "zod";

/**
 * Header parameters of `enrollMfaSignIn` (POST /auth/sign-ins/{id}/enroll-mfa).
 */
export const enrollMfaSignInHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
