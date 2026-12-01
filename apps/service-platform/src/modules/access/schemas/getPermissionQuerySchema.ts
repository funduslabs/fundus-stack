import { z } from "zod";

/**
 * Query parameters of `getPermission` (GET /organization/permissions/{id}).
 */
export const getPermissionQuerySchema = z.object({
  /**
   * Relationships: `product`.
   */
  include: z.string().optional(),
  "fields[permissions]": z.string().optional(),
});
