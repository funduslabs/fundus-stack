import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Notification } from "../interfaces/Notification.ts";
import type { NotificationKey } from "../interfaces/NotificationKey.ts";
import { notificationsNotification } from "../tables/notificationsNotification.ts";

/**
 * One notification of a user, or `undefined`; with `forUpdate` locked until
 * the transaction ends, so two changes cannot pass the same `If-Match`.
 */
export async function findNotification(
  transaction: TenantTransaction,
  input: NotificationKey & { readonly forUpdate?: boolean },
): Promise<Notification | undefined> {
  const query = transaction.database
    .select()
    .from(notificationsNotification)
    .where(
      and(
        eq(notificationsNotification.tenantId, transaction.tenantId),
        eq(notificationsNotification.userId, input.userId),
        eq(notificationsNotification.id, input.notificationId),
      ),
    )
    .limit(1);
  const [notification] = await (input.forUpdate === true ? query.for("update") : query);
  return notification;
}
