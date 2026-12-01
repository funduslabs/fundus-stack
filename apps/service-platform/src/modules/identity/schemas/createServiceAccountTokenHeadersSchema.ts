import { z } from "zod";

/**
 * Header parameters of `createServiceAccountToken` (POST /organization/service-accounts/{id}/tokens).
 */
export const createServiceAccountTokenHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
