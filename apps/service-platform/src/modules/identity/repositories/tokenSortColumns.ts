import { sql, type SQL } from "drizzle-orm";
import type { TokenSortField } from "../interfaces/TokenSortField.ts";
import { identityToken } from "../tables/identityToken.ts";

/**
 * The sort expressions of tokens; timestamps in milliseconds, the
 * precision of cursors; tokens never used sort first (`-infinity`).
 */
export const tokenSortColumns: Readonly<Record<TokenSortField, SQL>> = {
  createdAt: sql`date_trunc('milliseconds', ${identityToken.createdAt})`,
  lastUsedAt: sql`coalesce(date_trunc('milliseconds', ${identityToken.lastUsedAt}), '-infinity'::timestamptz)`,
  id: sql`${identityToken.id}::text`,
};
