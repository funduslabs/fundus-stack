import { sql, type SQL } from "drizzle-orm";
import type { IRoleSortField } from "../interfaces/IRoleSortField.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/**
 * The sort expressions of roles; timestamps in milliseconds, the precision
 * of cursors.
 *
 * @returns The expressions by field.
 */
export function roleSortColumns(): Readonly<Record<IRoleSortField, SQL>> {
  return {
    name: sql`${accessRole.name}`,
    createdAt: sql`date_trunc('milliseconds', ${accessRole.createdAt})`,
    id: sql`${accessRole.id}::text`,
  };
}
