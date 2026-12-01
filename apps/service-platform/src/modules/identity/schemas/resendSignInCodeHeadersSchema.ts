import { z } from "zod";

/**
 * Header parameters of `resendSignInCode` (POST /auth/sign-ins/{id}/resend-code).
 */
export const resendSignInCodeHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
