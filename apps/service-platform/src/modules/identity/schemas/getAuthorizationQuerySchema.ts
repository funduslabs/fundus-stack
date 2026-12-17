import { z } from "zod";

/**
 * Query parameters of `getAuthorization` (GET /auth/authorizations/{id}).
 */
export const getAuthorizationQuerySchema = z.object({
  "fields[authorizations]": z.string().optional(),
});
