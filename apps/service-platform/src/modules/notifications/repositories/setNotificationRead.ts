import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Notification } from "../interfaces/Notification.ts";
import { notificationsNotification } from "../tables/notificationsNotification.ts";

/** Marks a notification of the transaction's tenant as read or unread. */
export async function setNotificationRead(
  transaction: TenantTransaction,
  notification: Pick<Notification, "id" | "read">,
): Promise<void> {
  await transaction.database
    .update(notificationsNotification)
    .set({ read: notification.read })
    .where(
      and(
        eq(notificationsNotification.tenantId, transaction.tenantId),
        eq(notificationsNotification.id, notification.id),
      ),
    );
}
