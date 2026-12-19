import { sql, type SQL } from "drizzle-orm";
import type { IUserSortField } from "../interfaces/IUserSortField.ts";
import { directoryUser } from "../../../tables/directoryUser.ts";

/**
 * The sort expressions of users. Timestamps are compared in milliseconds,
 * the precision of cursors; users who never signed in sort first
 * (`-infinity`).
 *
 * @returns The expressions by field.
 */
export function userSortColumns(): Readonly<Record<IUserSortField, SQL>> {
  return {
    displayName: sql`${directoryUser.displayName}`,
    email: sql`${directoryUser.email}`,
    createdAt: sql`date_trunc('milliseconds', ${directoryUser.createdAt})`,
    lastSignInAt: sql`coalesce(date_trunc('milliseconds', ${directoryUser.lastSignInAt}), '-infinity'::timestamptz)`,
    id: sql`${directoryUser.id}::text`,
  };
}
