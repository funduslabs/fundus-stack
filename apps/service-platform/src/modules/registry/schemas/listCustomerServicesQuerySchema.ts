import { z } from "zod";

/**
 * Query parameters of `listCustomerServices` (GET /organization/customer-services).
 */
export const listCustomerServicesQuerySchema = z.object({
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
  "fields[customer-services]": z.string().optional(),
});
