import { sql, type SQL } from "drizzle-orm";
import type { TeamSortField } from "../interfaces/TeamSortField.ts";
import { directoryTeam } from "../tables/directoryTeam.ts";

/**
 * The sort expressions of teams; timestamps in milliseconds, the
 * precision of cursors.
 */
export const teamSortColumns: Readonly<Record<TeamSortField, SQL>> = {
  name: sql`${directoryTeam.name}`,
  createdAt: sql`date_trunc('milliseconds', ${directoryTeam.createdAt})`,
  id: sql`${directoryTeam.id}::text`,
};
