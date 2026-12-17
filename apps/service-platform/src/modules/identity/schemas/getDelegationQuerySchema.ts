import { z } from "zod";

/**
 * Query parameters of `getDelegation` (GET /auth/delegations/{id}).
 */
export const getDelegationQuerySchema = z.object({
  "fields[delegations]": z.string().optional(),
});
