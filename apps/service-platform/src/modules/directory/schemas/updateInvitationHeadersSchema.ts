import { z } from "zod";

/**
 * Header parameters of `updateInvitation` (PATCH /organization/invitations/{id}).
 */
export const updateInvitationHeadersSchema = z.object({
  /**
   * Strong `ETag` of the resource.
   */
  "if-match": z.string(),
});
