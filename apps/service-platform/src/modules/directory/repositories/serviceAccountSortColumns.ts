import { sql, type SQL } from "drizzle-orm";
import type { IServiceAccountSortField } from "../interfaces/IServiceAccountSortField.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * The sort expressions of service accounts; timestamps are compared in
 * milliseconds, the precision of cursors.
 *
 * @returns The expressions by field.
 */
export function serviceAccountSortColumns(): Readonly<Record<IServiceAccountSortField, SQL>> {
  return {
    name: sql`${directoryServiceAccount.name}`,
    createdAt: sql`date_trunc('milliseconds', ${directoryServiceAccount.createdAt})`,
    id: sql`${directoryServiceAccount.id}::text`,
  };
}
