import { z } from "zod";
import { idSchema } from "../../../shared/schemas/idSchema.ts";

/**
 * Path parameters of `resendTenantOwnerInvitation` (POST /tenants/{id}/resend-owner-invitation).
 */
export const resendTenantOwnerInvitationPathSchema = z.object({
  id: idSchema,
});
