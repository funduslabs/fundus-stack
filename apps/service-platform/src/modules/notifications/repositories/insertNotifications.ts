import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { NewNotification } from "../interfaces/NewNotification.ts";
import type { Notification } from "../interfaces/Notification.ts";
import { notificationsNotification } from "../tables/notificationsNotification.ts";

/** Rows per statement, well below PostgreSQL's limit of parameters. */
const ROWS_PER_INSERT = 1000;

/**
 * Stores notifications and returns the new ones: a receiver who has one of
 * the event already keeps it, so an event handled twice notifies once.
 */
export async function insertNotifications(
  transaction: TenantTransaction,
  notifications: readonly NewNotification[],
): Promise<Notification[]> {
  const rows = notifications.map((notification) => ({ tenantId: transaction.tenantId, ...notification }));
  const stored: Notification[] = [];
  for (let start = 0; start < rows.length; start += ROWS_PER_INSERT) {
    const chunk = rows.slice(start, start + ROWS_PER_INSERT);
    stored.push(
      ...(await transaction.database
        .insert(notificationsNotification)
        .values(chunk)
        .onConflictDoNothing()
        .returning()),
    );
  }
  return stored;
}
