import { z } from "zod";

/**
 * Header parameters of `createLocalModule` (POST /auth/local-modules).
 */
export const createLocalModuleHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
