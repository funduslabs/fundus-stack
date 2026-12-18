import { z } from "zod";

/**
 * Header parameters of `resetOwnerAccessTenant` (POST /tenants/{id}/reset-owner-access).
 */
export const resetOwnerAccessTenantHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
