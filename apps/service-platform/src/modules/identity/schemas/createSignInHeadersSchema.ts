import { z } from "zod";

/**
 * Header parameters of `createSignIn` (POST /auth/sign-ins).
 */
export const createSignInHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
