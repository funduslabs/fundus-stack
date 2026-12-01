import { z } from "zod";

/**
 * Query parameters of `listLicenses` (GET /organization/licenses).
 */
export const listLicensesQuerySchema = z.object({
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
   * Comma-separated, `-` for descending. Fields: `createdAt`.
   */
  sort: z.string().optional(),
  /**
   * Relationships: `product`, `acquiredBy`.
   */
  include: z.string().optional(),
  "fields[licenses]": z.string().optional(),
});
