import { z } from "zod";

/**
 * Request body of `createInvitationAcceptance` (POST /auth/invitation-acceptances). The
 * token is a member of the body, so it is in no path or query.
 */
export const invitationAcceptancesCreateDocumentSchema = z.object({
  data: z.object({
    type: z.literal("invitation-acceptances"),
    attributes: z.object({
      token: z.string(),
      displayName: z.string(),
    }),
  }),
});
