import { z } from "zod";

/**
 * Request body of `resetTenantOwnerAccess` (POST /tenants/{id}/reset-owner-access).
 */
export const resetTenantOwnerAccessRequestBodySchema = z.object({
  data: z.object({
    type: z.literal("owner-access-resets"),
    attributes: z.object({
      email: z.email(),
      reason: z.string().min(10),
    }),
  }),
});
