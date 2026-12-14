import { sql, type SQL } from "drizzle-orm";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * The sort expressions of deliveries; timestamps in milliseconds, the
 * precision of cursors.
 */
export const deliverySortColumns: Readonly<Record<string, SQL>> = {
  createdAt: sql`date_trunc('milliseconds', ${webhooksDelivery.createdAt})`,
  id: sql`${webhooksDelivery.id}::text`,
};
