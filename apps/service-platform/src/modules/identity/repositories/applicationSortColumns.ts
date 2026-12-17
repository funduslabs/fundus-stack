import { sql, type SQL } from "drizzle-orm";
import type { ApplicationSortField } from "../interfaces/ApplicationSortField.ts";
import { oauthApplication } from "../tables/oauthApplication.ts";

/**
 * The sort expressions of applications. Timestamps are compared in
 * milliseconds, the precision of cursors; applications never used sort
 * first (`-infinity`).
 */
export const applicationSortColumns: Readonly<Record<ApplicationSortField, SQL>> = {
  clientName: sql`${oauthApplication.clientName}`,
  registeredAt: sql`date_trunc('milliseconds', ${oauthApplication.createdAt})`,
  lastUsedAt: sql`coalesce(date_trunc('milliseconds', ${oauthApplication.lastUsedAt}), '-infinity'::timestamptz)`,
  id: sql`${oauthApplication.id}::text`,
};
