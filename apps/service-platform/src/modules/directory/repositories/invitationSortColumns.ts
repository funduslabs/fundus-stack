import { sql, type SQL } from "drizzle-orm";
import type { IInvitationSortField } from "../interfaces/IInvitationSortField.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * The sort expressions of invitations; timestamps in milliseconds, the
 * precision of cursors.
 *
 * @returns The expressions by field.
 */
export function invitationSortColumns(): Readonly<Record<IInvitationSortField, SQL>> {
  return {
    createdAt: sql`date_trunc('milliseconds', ${directoryInvitation.createdAt})`,
    expiresAt: sql`date_trunc('milliseconds', ${directoryInvitation.expiresAt})`,
    id: sql`${directoryInvitation.id}::text`,
  };
}
