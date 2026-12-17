import { sql, type SQL } from "drizzle-orm";
import { registryGatewayRoute } from "../../../tables/registryGatewayRoute.ts";

/**
 * The sort expressions of gateway routes; timestamps in milliseconds, the
 * precision of cursors. `id` breaks ties.
 */
export const gatewayRouteSortColumns: Readonly<Record<string, SQL>> = {
  target: sql`${registryGatewayRoute.target}`,
  createdAt: sql`date_trunc('milliseconds', ${registryGatewayRoute.createdAt})`,
  id: sql`${registryGatewayRoute.id}::text`,
};
