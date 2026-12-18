import { z } from "zod";
import { idSchema } from "../../../schemas/idSchema.ts";

/**
 * Path parameters of `resendOwnerInvitationTenant` (POST /tenants/{id}/resend-owner-invitation).
 */
export const resendOwnerInvitationTenantPathSchema = z.object({
  id: idSchema,
});
