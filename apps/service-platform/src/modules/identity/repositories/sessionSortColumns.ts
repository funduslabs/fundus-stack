import { sql, type SQL } from "drizzle-orm";
import type { SessionSortField } from "../interfaces/SessionSortField.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * The sort expressions of sessions; timestamps in milliseconds, the
 * precision of cursors.
 *
 * @returns The expressions by field.
 */
export function sessionSortColumns(): Readonly<Record<SessionSortField, SQL>> {
  return {
    createdAt: sql`date_trunc('milliseconds', ${identitySession.createdAt})`,
    lastActiveAt: sql`date_trunc('milliseconds', ${identitySession.lastActiveAt})`,
    id: sql`${identitySession.id}::text`,
  };
}
