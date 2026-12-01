import { z } from "zod";

/**
 * Query parameters of `getRole` (GET /organization/roles/{id}).
 */
export const getRoleQuerySchema = z.object({
  /**
   * Relationships: `permissions`.
   */
  include: z.string().optional(),
  "fields[roles]": z.string().optional(),
});
