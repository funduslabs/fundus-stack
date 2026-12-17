import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { EventConsumer } from "../../../shared/outbox/interfaces/EventConsumer.ts";
import { deleteUserNotifications } from "../repositories/deleteUserNotifications.ts";

/** Outbox consumer of `platform.user.deleted`: deletes the user's notifications. */
export const removeNotificationsOfDeletedUser: EventConsumer = async (context, event) => {
  const userId = (event.data as Readonly<Record<string, unknown>>)["userId"];
  if (event.type !== "platform.user.deleted" || typeof userId !== "string") return;
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: (transaction) => deleteUserNotifications(transaction, { userId }),
  });
};
