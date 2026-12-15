import { z } from "zod";

/**
 * Query parameters of `listCustomerModules` (GET /organization/customer-modules).
 */
export const listCustomerModulesQuerySchema = z.object({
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
   * Comma-separated, `-` for descending. Fields: `slug`, `createdAt`.
   */
  sort: z.string().optional(),
  "fields[customer-modules]": z.string().optional(),
});
