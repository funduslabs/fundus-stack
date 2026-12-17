import { and, eq } from "drizzle-orm";
import type { TenantTransaction } from "../../../shared/database/interfaces/TenantTransaction.ts";
import { notificationsNotification } from "../tables/notificationsNotification.ts";

/** Deletes every notification of a user of the transaction's tenant. */
export async function deleteUserNotifications(
  transaction: TenantTransaction,
  input: { readonly userId: string },
): Promise<void> {
  await transaction.database
    .delete(notificationsNotification)
    .where(
      and(
        eq(notificationsNotification.tenantId, transaction.tenantId),
        eq(notificationsNotification.userId, input.userId),
      ),
    );
}
