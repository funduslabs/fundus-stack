import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `updateInvitation` (PATCH /organization/invitations/{id}).
 */
export const updateInvitationPathSchema = z.object({
  id: idSchema,
});
