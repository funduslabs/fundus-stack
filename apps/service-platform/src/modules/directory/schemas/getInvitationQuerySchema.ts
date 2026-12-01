import { z } from "zod";

/**
 * Query parameters of `getInvitation` (GET /organization/invitations/{id}).
 */
export const getInvitationQuerySchema = z.object({
  /**
   * Relationships: `invitedBy`, `user`.
   */
  include: z.string().optional(),
  "fields[invitations]": z.string().optional(),
});
