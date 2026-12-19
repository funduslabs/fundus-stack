import { and, eq } from "drizzle-orm";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INotification } from "../interfaces/INotification.ts";
import type { INotificationKey } from "../interfaces/INotificationKey.ts";
import { notificationsNotification } from "../tables/notificationsNotification.ts";

/**
 * One notification of a user, or `undefined`; with `forUpdate` locked until
 * the transaction ends, so two changes cannot pass the same `If-Match`.
 *
 * @param transaction - The transaction of the user's tenant.
 * @param input - The user, the notification and whether to lock its row.
 * @returns The notification, or `undefined` when the user has none with that id.
 */
export async function findNotification(
  transaction: ITenantTransaction,
  input: INotificationKey & { readonly isForUpdate?: boolean },
): Promise<INotification | undefined> {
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
  const [notification] = await (input.isForUpdate === true ? query.for("update") : query);
  return notification;
}
