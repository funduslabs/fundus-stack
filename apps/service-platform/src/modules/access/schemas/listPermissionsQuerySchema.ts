import { z } from "zod";

/**
 * Query parameters of `listPermissions` (GET /organization/permissions).
 */
export const listPermissionsQuerySchema = z.object({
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
  /**
   * Comma-separated values match any: `platform` or a product namespace (`mcp_gateway`).
   */
  "filter[namespace]": z.string().optional(),
  /**
   * Comma-separated product slugs.
   */
  "filter[product]": z.string().optional(),
  /**
   * Relationships: `product`.
   */
  include: z.string().optional(),
  "fields[permissions]": z.string().optional(),
});
