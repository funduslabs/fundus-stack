import { z } from "zod";

/**
 * Header parameters of `createUser` (POST /organization/users).
 */
export const createUserHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
