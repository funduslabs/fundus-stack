import { z } from "zod";

/**
 * Query parameters of `getLicense` (GET /organization/licenses/{id}).
 */
export const getLicenseQuerySchema = z.object({
  /**
   * Relationships: `product`, `acquiredBy`.
   */
  include: z.string().optional(),
  "fields[licenses]": z.string().optional(),
});
