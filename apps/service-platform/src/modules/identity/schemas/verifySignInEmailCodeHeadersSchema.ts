import { z } from "zod";

/**
 * Header parameters of `verifySignInEmailCode` (POST /auth/sign-ins/{id}/verify-email-code).
 */
export const verifySignInEmailCodeHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
