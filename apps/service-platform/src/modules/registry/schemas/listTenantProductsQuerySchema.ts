import { z } from "zod";

/**
 * Query parameters of `listTenantProducts` (GET /tenants/{tenantId}/products).
 */
export const listTenantProductsQuerySchema = z.object({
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
   * Only products that are enabled for the tenant (or, `false`, only those that are not).
   */
  "filter[isEnabled]": z.stringbool().optional(),
  /**
   * Comma-separated, `-` for descending. Fields: `name`.
   */
  sort: z.string().optional(),
  "fields[products]": z.string().optional(),
});
