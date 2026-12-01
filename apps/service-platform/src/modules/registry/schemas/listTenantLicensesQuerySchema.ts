import { z } from "zod";

/**
 * Query parameters of `listTenantLicenses` (GET /tenants/{id}/licenses).
 */
export const listTenantLicensesQuerySchema = z.object({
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
  "filter[product]": z.string().optional(),
  /**
   * Comma-separated values match any.
   */
  "filter[status]": z.string().optional(),
  /**
   * Comma-separated values match any.
   */
  "filter[source]": z.string().optional(),
  /**
   * Comma-separated, `-` for descending. Fields: `createdAt`.
   */
  sort: z.string().optional(),
  /**
   * Relationships: `product`.
   */
  include: z.string().optional(),
  "fields[licenses]": z.string().optional(),
});
