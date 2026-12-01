import { z } from "zod";

/**
 * Header parameters of `reauthenticateCurrentSession` (POST /auth/sessions/current/reauthenticate).
 */
export const reauthenticateCurrentSessionHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
