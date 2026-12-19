import { sql, type SQL } from "drizzle-orm";
import { identityIdentityProvider } from "../../../tables/identityIdentityProvider.ts";

/**
 * The sort expressions of identity providers; timestamps in milliseconds,
 * the precision of cursors.
 *
 * @returns The expressions by field.
 */
export function identityProviderSortColumns(): Readonly<Record<string, SQL>> {
  return {
    createdAt: sql`date_trunc('milliseconds', ${identityIdentityProvider.createdAt})`,
    id: sql`${identityIdentityProvider.id}::text`,
  };
}
