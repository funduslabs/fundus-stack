import { z } from "zod";

/**
 * Query parameters of `listApplications` (GET /organization/applications).
 */
export const listApplicationsQuerySchema = z.object({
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
  "filter[search]": z.string().min(2).optional(),
  /**
   * Comma-separated, `-` for descending. Fields: `clientName`, `registeredAt`, `lastUsedAt`.
   */
  sort: z.string().optional(),
  "fields[applications]": z.string().optional(),
});
