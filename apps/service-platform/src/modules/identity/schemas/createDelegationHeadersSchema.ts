import { z } from "zod";

/**
 * Header parameters of `createDelegation` (POST /auth/delegations).
 */
export const createDelegationHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
