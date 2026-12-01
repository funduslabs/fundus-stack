import { z } from "zod";

/**
 * Header parameters of `createUserToken` (POST /organization/users/{id}/tokens).
 */
export const createUserTokenHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
