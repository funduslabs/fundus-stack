import { z } from "zod";

/**
 * Header parameters of `enrollSignInMfa` (POST /auth/sign-ins/{id}/enroll-mfa).
 */
export const enrollSignInMfaHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
