import { z } from "zod";

/**
 * Header parameters of `createTenant` (POST /tenants).
 */
export const createTenantHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
