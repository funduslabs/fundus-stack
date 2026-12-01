import { z } from "zod";

/**
 * Query parameters of `getCurrentSession` (GET /auth/sessions/current).
 */
export const getCurrentSessionQuerySchema = z.object({
  "fields[sessions]": z.string().optional(),
});
