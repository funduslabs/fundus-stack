import { z } from "zod";

/**
 * Header parameters of `createIdentityProvider` (POST /identity-providers).
 */
export const createIdentityProviderHeadersSchema = z.object({
  "idempotency-key": z.string().max(255).optional(),
});
