import { z } from "zod";

/**
 * Query parameters of `getUserSession` (GET /organization/users/{userId}/sessions/{id}).
 */
export const getUserSessionQuerySchema = z.object({
  "fields[sessions]": z.string().optional(),
});
