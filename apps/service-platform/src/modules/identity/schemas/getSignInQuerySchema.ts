import { z } from "zod";

/**
 * Query parameters of `getSignIn` (GET /auth/sign-ins/{id}).
 */
export const getSignInQuerySchema = z.object({
  "fields[sign-ins]": z.string().optional(),
});
