import { and, eq } from "drizzle-orm";
import { sortConditionsOf } from "../../../repositories/sortConditionsOf.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INotification } from "../interfaces/INotification.ts";
import type { INotificationListQuery } from "../interfaces/INotificationListQuery.ts";
import { notificationsNotification } from "../tables/notificationsNotification.ts";
import { notificationSortColumns } from "./notificationSortColumns.ts";

/**
 * Reads the notifications of one user of the transaction's tenant in the sort
 * order, starting after the cursor (keyset pagination).
 *
 * @param transaction - The transaction whose tenant is read.
 * @param input - The user, read filter, sort order, cursor and page size.
 * @returns At most `limit` notifications.
 */
export async function listNotificationRows(
  transaction: ITenantTransaction,
  input: INotificationListQuery,
): Promise<INotification[]> {
  const { after, orderBy } = sortConditionsOf(input, notificationSortColumns(), ["createdAt"]);
  return transaction.database
    .select()
    .from(notificationsNotification)
    .where(
      and(
        eq(notificationsNotification.tenantId, transaction.tenantId),
        eq(notificationsNotification.userId, input.userId),
        input.isRead === undefined ? undefined : eq(notificationsNotification.isRead, input.isRead),
        after,
      ),
    )
    .orderBy(...orderBy)
    .limit(input.limit);
}
