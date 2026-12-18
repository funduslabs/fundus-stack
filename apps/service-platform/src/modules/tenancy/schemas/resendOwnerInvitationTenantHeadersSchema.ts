import { z } from "zod";

/**
 * Header parameters of `resendOwnerInvitationTenant` (POST /tenants/{id}/resend-owner-invitation).
 */
export const resendOwnerInvitationTenantHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
