import { sql, type SQL } from "drizzle-orm";
import type { ISessionSortField } from "../interfaces/ISessionSortField.ts";
import { identitySession } from "../tables/identitySession.ts";

/**
 * The sort expressions of sessions; timestamps in milliseconds, the
 * precision of cursors.
 *
 * @returns The expressions by field.
 */
export function sessionSortColumns(): Readonly<Record<ISessionSortField, SQL>> {
  return {
    createdAt: sql`date_trunc('milliseconds', ${identitySession.createdAt})`,
    lastActiveAt: sql`date_trunc('milliseconds', ${identitySession.lastActiveAt})`,
    id: sql`${identitySession.id}::text`,
  };
}
