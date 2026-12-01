import { z } from "zod";

/**
 * Query parameters of `getServiceAccount` (GET /organization/service-accounts/{id}).
 */
export const getServiceAccountQuerySchema = z.object({
  /**
   * Relationships: `owner`, `teams`, `roles`, `permissions`, `effectivePermissions`.
   */
  include: z.string().optional(),
  "fields[service-accounts]": z.string().optional(),
});
