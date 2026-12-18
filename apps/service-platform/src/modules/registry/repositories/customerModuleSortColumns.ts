import { sql, type SQL } from "drizzle-orm";
import { registryCustomerModule } from "../tables/registryCustomerModule.ts";

/**
 * The sort expressions of customer modules; timestamps in milliseconds,
 * the precision of cursors. `id` breaks ties.
 *
 * @returns The expressions by field.
 */
export function customerModuleSortColumns(): Readonly<Record<string, SQL>> {
  return {
    slug: sql`${registryCustomerModule.slug}`,
    createdAt: sql`date_trunc('milliseconds', ${registryCustomerModule.createdAt})`,
    id: sql`${registryCustomerModule.id}::text`,
  };
}
