import { sql, type SQL } from "drizzle-orm";
import type { ServiceAccountSortField } from "../interfaces/ServiceAccountSortField.ts";
import { directoryServiceAccount } from "../../../tables/directoryServiceAccount.ts";

/**
 * The sort expressions of service accounts; timestamps are compared in
 * milliseconds, the precision of cursors.
 */
export const serviceAccountSortColumns: Readonly<Record<ServiceAccountSortField, SQL>> = {
  name: sql`${directoryServiceAccount.name}`,
  createdAt: sql`date_trunc('milliseconds', ${directoryServiceAccount.createdAt})`,
  id: sql`${directoryServiceAccount.id}::text`,
};
