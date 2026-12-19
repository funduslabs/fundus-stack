import { z } from "zod";

/**
 * Query parameters of `getIdentityProvider` (GET /identity-providers/{id}).
 */
export const getIdentityProviderQuerySchema = z.object({
  "fields[identity-providers]": z.string().optional(),
});
