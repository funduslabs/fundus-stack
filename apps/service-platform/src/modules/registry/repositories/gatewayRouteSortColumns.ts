import { sql, type SQL } from "drizzle-orm";
import { registryGatewayRoute } from "../../../tables/registryGatewayRoute.ts";

/**
 * The sort expressions of gateway routes; timestamps in milliseconds, the
 * precision of cursors. `id` breaks ties.
 *
 * @returns The expressions by field.
 */
export function gatewayRouteSortColumns(): Readonly<Record<string, SQL>> {
  return {
    target: sql`${registryGatewayRoute.target}`,
    createdAt: sql`date_trunc('milliseconds', ${registryGatewayRoute.createdAt})`,
    id: sql`${registryGatewayRoute.id}::text`,
  };
}
