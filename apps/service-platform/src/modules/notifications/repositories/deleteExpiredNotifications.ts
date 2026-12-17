import { and, eq, lt } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { notificationsNotification } from "../tables/notificationsNotification.ts";

/** Deletes the notifications of the transaction's tenant created before a time. */
export async function deleteExpiredNotifications(
  transaction: TenantTransaction,
  input: { readonly createdBefore: Date },
): Promise<void> {
  await transaction.database
    .delete(notificationsNotification)
    .where(
      and(
        eq(notificationsNotification.tenantId, transaction.tenantId),
        lt(notificationsNotification.createdAt, input.createdBefore),
      ),
    );
}
