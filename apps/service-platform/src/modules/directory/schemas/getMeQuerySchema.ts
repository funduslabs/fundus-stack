import { z } from "zod";

/**
 * Query parameters of `getMe` (GET /auth/me).
 */
export const getMeQuerySchema = z.object({
  /**
   * Relationships: `teams`, `roles`, `permissions`, `effectivePermissions`.
   */
  include: z.string().optional(),
  "fields[users]": z.string().optional(),
});
