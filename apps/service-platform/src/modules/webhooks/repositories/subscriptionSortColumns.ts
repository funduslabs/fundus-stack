import { sql, type SQL } from "drizzle-orm";
import { webhooksSubscription } from "../tables/webhooksSubscription.ts";

/**
 * The sort expressions of subscriptions; timestamps in milliseconds, the
 * precision of cursors.
 *
 * @returns The expressions by field.
 */
export function subscriptionSortColumns(): Readonly<Record<string, SQL>> {
  return {
    createdAt: sql`date_trunc('milliseconds', ${webhooksSubscription.createdAt})`,
    id: sql`${webhooksSubscription.id}::text`,
  };
}
