import { sql, type SQL } from "drizzle-orm";
import { notificationsNotification } from "../tables/notificationsNotification.ts";

/**
 * The sort expressions of notifications; timestamps in milliseconds, the
 * precision of cursors. `id` breaks ties.
 *
 * @returns The expressions by field.
 */
export function notificationSortColumns(): Readonly<Record<string, SQL>> {
  return {
    createdAt: sql`date_trunc('milliseconds', ${notificationsNotification.createdAt})`,
    id: sql`${notificationsNotification.id}::text`,
  };
}
