import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INewNotification } from "../interfaces/INewNotification.ts";
import type { INotification } from "../interfaces/INotification.ts";
import { notificationsNotification } from "../tables/notificationsNotification.ts";

/** Rows per statement, well below PostgreSQL's limit of parameters. */
const ROWS_PER_INSERT = 1000;

/**
 * Stores notifications and returns the new ones: a receiver who has one of
 * the event already keeps it, so an event handled twice notifies once.
 *
 * @param transaction - The transaction of the tenant the notifications belong to.
 * @param notifications - The notifications to store, any number; they are inserted in chunks.
 * @returns The notifications that were new, without those a receiver already had.
 */
export async function insertNotifications(
  transaction: ITenantTransaction,
  notifications: readonly INewNotification[],
): Promise<INotification[]> {
  const rows = notifications.map((notification) => ({ tenantId: transaction.tenantId, ...notification }));
  const stored: INotification[] = [];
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
