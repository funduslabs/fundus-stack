import { z } from "zod";

/**
 * Request body of `resetOwnerAccessTenant` (POST /tenants/{id}/reset-owner-access).
 */
export const resetOwnerAccessTenantRequestBodySchema = z.object({
  data: z.object({
    type: z.literal("owner-access-resets"),
    attributes: z.object({
      email: z.email(),
      reason: z.string().min(10),
    }),
  }),
});
