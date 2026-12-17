import { z } from "zod";

/**
 * Query parameters of `listServiceAccountPermissions` (GET /organization/service-accounts/{id}/relationships/permissions).
 */
export const listServiceAccountPermissionsQuerySchema = z.object({
  /**
   * @default 50
   */
  "page[size]": z.coerce.number().int().min(1).max(200).default(50),
  /**
   * Cursor from `links.next`.
   */
  "page[after]": z.string().optional(),
  /**
   * Cursor from `links.prev`.
   */
  "page[before]": z.string().optional(),
});
