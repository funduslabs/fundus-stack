import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `getInvitation` (GET /organization/invitations/{id}).
 */
export const getInvitationPathSchema = z.object({
  id: idSchema,
});
