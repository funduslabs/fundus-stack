import { sql, type SQL } from "drizzle-orm";
import type { ICredentialSortField } from "../interfaces/ICredentialSortField.ts";
import { identityServiceAccountCredential } from "../tables/identityServiceAccountCredential.ts";

/**
 * The sort expressions of credentials; timestamps in milliseconds, the
 * precision of cursors; credentials never used sort first (`-infinity`).
 *
 * @returns The expressions by field.
 */
export function credentialSortColumns(): Readonly<Record<ICredentialSortField, SQL>> {
  return {
    createdAt: sql`date_trunc('milliseconds', ${identityServiceAccountCredential.createdAt})`,
    lastUsedAt: sql`coalesce(date_trunc('milliseconds', ${identityServiceAccountCredential.lastUsedAt}), '-infinity'::timestamptz)`,
    id: sql`${identityServiceAccountCredential.id}::text`,
  };
}
