import { sql, type SQL } from "drizzle-orm";
import type { SessionSortField } from "../interfaces/SessionSortField.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * The sort expressions of sessions; timestamps in milliseconds, the
 * precision of cursors.
 */
export const sessionSortColumns: Readonly<Record<SessionSortField, SQL>> = {
  createdAt: sql`date_trunc('milliseconds', ${identitySession.createdAt})`,
  lastActiveAt: sql`date_trunc('milliseconds', ${identitySession.lastActiveAt})`,
  id: sql`${identitySession.id}::text`,
};
