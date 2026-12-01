import { z } from "zod";

/**
 * Request body of `acceptInvitation` (POST /auth/invitations/accept).
 */
export const acceptInvitationRequestBodySchema = z.object({
  token: z.string(),
  displayName: z.string(),
});
