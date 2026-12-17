import { z } from "zod";

/**
 * Query parameters of `getUserSession` (GET /organization/users/{id}/sessions/{sessionId}).
 */
export const getUserSessionQuerySchema = z.object({
  "fields[sessions]": z.string().optional(),
});
