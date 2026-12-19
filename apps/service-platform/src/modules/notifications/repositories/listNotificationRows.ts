import { and, asc, desc, eq, sql, type SQL } from "drizzle-orm";
import { keysetCondition } from "../../../repositories/keysetCondition.ts";
import type { ITenantTransaction } from "../../../interfaces/ITenantTransaction.ts";
import type { INotification } from "../interfaces/INotification.ts";
import type { INotificationListQuery } from "../interfaces/INotificationListQuery.ts";
import { notificationsNotification } from "../tables/notificationsNotification.ts";
import { notificationSortColumns } from "./notificationSortColumns.ts";

/**
 * Reads the notifications of one user of the transaction's tenant in the sort
 * order, starting after the cursor (keyset pagination).
 */
export async function listNotificationRows(
  transaction: ITenantTransaction,
  input: INotificationListQuery,
): Promise<INotification[]> {
  const columns = input.sort.map((field) => notificationSortColumns()[field.field] as SQL);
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
        input.isRead === undefined ? undefined : eq(notificationsNotification.isRead, input.isRead),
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
