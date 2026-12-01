import { z } from "zod";

/**
 * Header parameters of `createInvitation` (POST /organization/invitations).
 */
export const createInvitationHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
