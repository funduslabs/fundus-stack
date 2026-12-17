import { and, asc, desc, eq, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../shared/database/keysetCondition.ts";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import type { Notification } from "../interfaces/Notification.ts";
import type { NotificationListQuery } from "../interfaces/NotificationListQuery.ts";
import { notificationsNotification } from "../tables/notificationsNotification.ts";
import { notificationSortColumns } from "./notificationSortColumns.ts";

/**
 * Reads the notifications of one user of the transaction's tenant in the sort
 * order, starting after the cursor (keyset pagination).
 */
export async function listNotificationRows(
  transaction: TenantTransaction,
  input: NotificationListQuery,
): Promise<Notification[]> {
  const columns = input.sort.map((field) => notificationSortColumns[field.field] as SQL);
  const after =
    input.cursor === undefined
      ? undefined
      : keysetCondition(
          input.sort.map((field, index) => ({
            column: columns[index] as SQL,
            direction: field.direction,
            value:
              field.field === "createdAt"
                ? sql`${input.cursor?.[index]}::timestamptz`
                : input.cursor?.[index],
          })),
        );
  return transaction.database
    .select()
    .from(notificationsNotification)
    .where(
      and(
        eq(notificationsNotification.tenantId, transaction.tenantId),
        eq(notificationsNotification.userId, input.userId),
        input.read === undefined ? undefined : eq(notificationsNotification.read, input.read),
        after,
      ),
    )
    .orderBy(
      ...input.sort.map((field, index) =>
        (field.direction === "ascending" ? asc : desc)(columns[index] as SQL),
      ),
    )
    .limit(input.limit);
}
