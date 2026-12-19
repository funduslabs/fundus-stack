import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INotification } from "../interfaces/INotification.ts";
import { notificationsNotification } from "../tables/notificationsNotification.ts";

/**
 * Marks a notification of the transaction's tenant as read or unread.
 *
 * @param transaction - The transaction of the notification's tenant.
 * @param notification - The notification's id and whether it is read now.
 */
export async function setNotificationRead(
  transaction: ITenantTransaction,
  notification: Pick<INotification, "id" | "isRead">,
): Promise<void> {
  await transaction.database
    .update(notificationsNotification)
    .set({ isRead: notification.isRead })
    .where(
      and(
        eq(notificationsNotification.tenantId, transaction.tenantId),
        eq(notificationsNotification.id, notification.id),
      ),
    );
}
