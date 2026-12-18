import { sql, type SQL } from "drizzle-orm";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";

/**
 * The sort expressions of customer services; timestamps in milliseconds,
 * the precision of cursors. `id` breaks ties.
 *
 * @returns The expressions by field.
 */
export function customerServiceSortColumns(): Readonly<Record<string, SQL>> {
  return {
    slug: sql`${registryCustomerService.slug}`,
    createdAt: sql`date_trunc('milliseconds', ${registryCustomerService.createdAt})`,
    id: sql`${registryCustomerService.id}::text`,
  };
}
