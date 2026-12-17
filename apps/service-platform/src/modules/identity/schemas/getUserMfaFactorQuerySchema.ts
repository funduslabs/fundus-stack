import { z } from "zod";

/**
 * Query parameters of `getUserMfaFactor` (GET /auth/mfa-factors/{id}).
 */
export const getUserMfaFactorQuerySchema = z.object({
  "fields[mfa-factors]": z.string().optional(),
});
