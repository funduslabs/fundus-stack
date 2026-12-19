import { lt } from "drizzle-orm";
import type { IPlatformTransaction } from "../../../interfaces/IPlatformTransaction.ts";
import { notificationsNotification } from "../tables/notificationsNotification.ts";

/**
 * Deletes the notifications of every tenant created before a time, in a
 * transaction of the notification purge worker.
 *
 * @param database - The purge worker's transaction, which sees every tenant.
 * @param input - The time before which a notification counts as expired.
 */
export async function deleteExpiredNotifications(
  database: IPlatformTransaction,
  input: { readonly createdBefore: Date },
): Promise<void> {
  await database
    .delete(notificationsNotification)
    .where(lt(notificationsNotification.createdAt, input.createdBefore));
}
