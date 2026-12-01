import { z } from "zod";

/**
 * Header parameters of `resetTenantOwnerAccess` (POST /tenants/{id}/reset-owner-access).
 */
export const resetTenantOwnerAccessHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
