import { z } from "zod";

/**
 * Header parameters of `createServiceAccount` (POST /organization/service-accounts).
 */
export const createServiceAccountHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
