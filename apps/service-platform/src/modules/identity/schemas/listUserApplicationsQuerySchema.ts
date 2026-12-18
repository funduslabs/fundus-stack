import { z } from "zod";

/**
 * Query parameters of `listUserApplications` (GET /organization/users/{userId}/authorized-applications).
 */
export const listUserApplicationsQuerySchema = z.object({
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
  "filter[application]": z.string().optional(),
  /**
   * Product slug; comma-separated values match any.
   */
  "filter[product]": z.string().optional(),
  /**
   * Comma-separated, `-` for descending. Fields: `name`, `authorizedAt`, `lastUsedAt`.
   */
  sort: z.string().optional(),
  /**
   * Relationships: `application`, `products`.
   */
  include: z.string().optional(),
  "fields[authorized-applications]": z.string().optional(),
});
