import { sql, type SQL } from "drizzle-orm";
import { registryCustomerService } from "../../../tables/registryCustomerService.ts";

/**
 * The sort expressions of customer services; timestamps in milliseconds,
 * the precision of cursors. `id` breaks ties.
 */
export const customerServiceSortColumns: Readonly<Record<string, SQL>> = {
  slug: sql`${registryCustomerService.slug}`,
  createdAt: sql`date_trunc('milliseconds', ${registryCustomerService.createdAt})`,
  id: sql`${registryCustomerService.id}::text`,
};
