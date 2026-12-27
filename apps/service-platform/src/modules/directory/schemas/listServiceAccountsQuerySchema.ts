import { z } from "zod";

/**
 * Query parameters of `listServiceAccounts` (GET /organization/service-accounts).
 */
export const listServiceAccountsQuerySchema = z.object({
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
   * `true` counts the resources of all pages into `meta.page.total`.
   */
  "page[total]": z.enum(["true", "false"]).optional(),
  /**
   * Comma-separated values match any.
   */
  "filter[status]": z.string().optional(),
  /**
   * Comma-separated values match any.
   */
  "filter[owner]": z.string().optional(),
  "filter[search]": z.string().min(2).optional(),
  /**
   * Comma-separated, `-` for descending. Fields: `name`, `createdAt`.
   */
  sort: z.string().optional(),
  /**
   * Relationships: `owner`.
   */
  include: z.string().optional(),
  "fields[service-accounts]": z.string().optional(),
});
