import { sql, type SQL } from "drizzle-orm";
import { registryLocalModule } from "../tables/registryLocalModule.ts";

/**
 * The sort expressions of local modules; timestamps in milliseconds,
 * the precision of cursors. `id` breaks ties.
 *
 * @returns The expressions by field.
 */
export function localModuleSortColumns(): Readonly<Record<string, SQL>> {
  return {
    slug: sql`${registryLocalModule.slug}`,
    createdAt: sql`date_trunc('milliseconds', ${registryLocalModule.createdAt})`,
    id: sql`${registryLocalModule.id}::text`,
  };
}
