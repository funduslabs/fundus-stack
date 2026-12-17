import { sql, type SQL } from "drizzle-orm";
import type { RoleSortField } from "../interfaces/RoleSortField.ts";
import { accessRole } from "../../../tables/accessRole.ts";

/**
 * The sort expressions of roles; timestamps in milliseconds, the precision
 * of cursors.
 */
export const roleSortColumns: Readonly<Record<RoleSortField, SQL>> = {
  name: sql`${accessRole.name}`,
  createdAt: sql`date_trunc('milliseconds', ${accessRole.createdAt})`,
  id: sql`${accessRole.id}::text`,
};
