import { z } from "zod";

/**
 * Header parameters of `resendTenantOwnerInvitation` (POST /tenants/{id}/resend-owner-invitation).
 */
export const resendTenantOwnerInvitationHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
