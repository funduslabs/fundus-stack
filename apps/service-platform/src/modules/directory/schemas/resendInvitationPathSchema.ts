import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `resendInvitation` (POST /organization/invitations/{id}/resend).
 */
export const resendInvitationPathSchema = z.object({
  id: idSchema,
});
