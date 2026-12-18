import { z } from "zod";

/**
 * Query parameters of `listUserSessions` (GET /organization/users/{userId}/sessions).
 */
export const listUserSessionsQuerySchema = z.object({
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
   * Comma-separated, `-` for descending. Fields: `createdAt`, `lastActiveAt`.
   */
  sort: z.string().optional(),
  "fields[sessions]": z.string().optional(),
});
