import { z } from "zod";

/**
 * Query parameters of `listTenantProductDeletions` (GET /tenant-product-deletions).
 */
export const listTenantProductDeletionsQuerySchema = z.object({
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
  "fields[tenant-product-deletions]": z.string().optional(),
});
