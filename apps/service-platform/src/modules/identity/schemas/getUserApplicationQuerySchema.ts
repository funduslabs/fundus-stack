import { z } from "zod";

/**
 * Query parameters of `getUserApplication` (GET /organization/users/{userId}/authorized-applications/{id}).
 */
export const getUserApplicationQuerySchema = z.object({
  /**
   * Relationships: `application`, `products`.
   */
  include: z.string().optional(),
  "fields[authorized-applications]": z.string().optional(),
});
