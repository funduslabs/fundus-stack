import { z } from "zod";

/**
 * Query parameters of `getUser` (GET /organization/users/{id}).
 */
export const getUserQuerySchema = z.object({
  /**
   * Relationships: `teams`, `roles`, `permissions`, `effectivePermissions`.
   */
  include: z.string().optional(),
  "fields[users]": z.string().optional(),
});
