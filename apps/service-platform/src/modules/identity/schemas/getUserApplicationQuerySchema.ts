import { z } from "zod";

/**
 * Query parameters of `getUserApplication` (GET /organization/users/{id}/applications/{applicationId}).
 */
export const getUserApplicationQuerySchema = z.object({
  /**
   * Relationships: `application`, `products`.
   */
  include: z.string().optional(),
  "fields[authorized-applications]": z.string().optional(),
});
