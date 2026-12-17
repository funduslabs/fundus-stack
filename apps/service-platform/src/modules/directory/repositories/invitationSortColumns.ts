import { sql, type SQL } from "drizzle-orm";
import type { InvitationSortField } from "../interfaces/InvitationSortField.ts";
import { directoryInvitation } from "../../../tables/directoryInvitation.ts";

/**
 * The sort expressions of invitations; timestamps in milliseconds, the
 * precision of cursors.
 */
export const invitationSortColumns: Readonly<Record<InvitationSortField, SQL>> = {
  createdAt: sql`date_trunc('milliseconds', ${directoryInvitation.createdAt})`,
  expiresAt: sql`date_trunc('milliseconds', ${directoryInvitation.expiresAt})`,
  id: sql`${directoryInvitation.id}::text`,
};
