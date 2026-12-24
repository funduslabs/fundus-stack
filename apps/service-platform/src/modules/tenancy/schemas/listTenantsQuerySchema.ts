import { z } from "zod";

/**
 * Query parameters of `listTenants` (GET /tenants).
 */
export const listTenantsQuerySchema = z.object({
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
   * Comma-separated values match any.
   */
  "filter[status]": z.string().optional(),
  /**
   * Comma-separated values match any.
   */
  "filter[slug]": z.string().optional(),
  /**
   * `true`: only demos; `false`: only the other tenants.
   */
  "filter[isDemo]": z.stringbool().optional(),
  "filter[search]": z.string().min(2).optional(),
  /**
   * Comma-separated, `-` for descending. Fields: `name`, `createdAt`.
   */
  sort: z.string().optional(),
  "fields[tenants]": z.string().optional(),
});
