import { sql, type SQL } from "drizzle-orm";
import { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * The sort expressions of local modules; timestamps in milliseconds,
 * the precision of cursors. `id` breaks ties.
 */
export const localModuleSortColumns: Readonly<Record<string, SQL>> = {
  slug: sql`${registryLocalModule.slug}`,
  createdAt: sql`date_trunc('milliseconds', ${registryLocalModule.createdAt})`,
  id: sql`${registryLocalModule.id}::text`,
};
