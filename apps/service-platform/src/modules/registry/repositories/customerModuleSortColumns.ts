import { sql, type SQL } from "drizzle-orm";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * The sort expressions of customer modules; timestamps in milliseconds,
 * the precision of cursors. `id` breaks ties.
 */
export const customerModuleSortColumns: Readonly<Record<string, SQL>> = {
  slug: sql`${registryCustomerModule.slug}`,
  createdAt: sql`date_trunc('milliseconds', ${registryCustomerModule.createdAt})`,
  id: sql`${registryCustomerModule.id}::text`,
};
