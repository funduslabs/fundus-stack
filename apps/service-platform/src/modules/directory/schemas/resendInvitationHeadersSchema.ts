import { z } from "zod";

/**
 * Header parameters of `resendInvitation` (POST /organization/invitations/{id}/resend).
 */
export const resendInvitationHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
