import { z } from "zod";

/** Query parameters of `listNotifications` (GET /auth/notifications). */
export const listNotificationsQuerySchema = z.object({
  /**
   * @default 50
   */
  "page[size]": z.coerce.number().int().min(1).max(200).default(50),
  /** Cursor from `links.next`. */
  "page[after]": z.string().optional(),
  /** Cursor from `links.prev`. */
  "page[before]": z.string().optional(),
  /** Only read (`true`) or only unread (`false`) ones. */
  "filter[isRead]": z.enum(["true", "false"]).optional(),
  /** Comma-separated, `-` for descending. Fields: `createdAt`. */
  sort: z.string().optional(),
  "fields[notifications]": z.string().optional(),
});
