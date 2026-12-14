import { sql, type SQL } from "drizzle-orm";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * The sort expressions of subscriptions; timestamps in milliseconds, the
 * precision of cursors.
 */
export const subscriptionSortColumns: Readonly<Record<string, SQL>> = {
  createdAt: sql`date_trunc('milliseconds', ${webhooksSubscription.createdAt})`,
  id: sql`${webhooksSubscription.id}::text`,
};
