import { sql, type SQL } from "drizzle-orm";
import { webhooksDelivery } from "../tables/webhooksDelivery.ts";

/**
 * The sort expressions of deliveries; timestamps in milliseconds, the
 * precision of cursors.
 *
 * @returns The expressions by field.
 */
export function deliverySortColumns(): Readonly<Record<string, SQL>> {
  return {
    createdAt: sql`date_trunc('milliseconds', ${webhooksDelivery.createdAt})`,
    id: sql`${webhooksDelivery.id}::text`,
  };
}
