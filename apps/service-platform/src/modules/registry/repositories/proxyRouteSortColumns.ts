import { sql, type SQL } from "drizzle-orm";
import { registryProxyRoute } from "../../../tables/registryProxyRoute.ts";

/**
 * The sort expressions of proxy routes; timestamps in milliseconds, the
 * precision of cursors. `id` breaks ties.
 *
 * @returns The expressions by field.
 */
export function proxyRouteSortColumns(): Readonly<Record<string, SQL>> {
  return {
    target: sql`${registryProxyRoute.target}`,
    createdAt: sql`date_trunc('milliseconds', ${registryProxyRoute.createdAt})`,
    id: sql`${registryProxyRoute.id}::text`,
  };
}
