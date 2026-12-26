import { ok } from "@fundusstack/platform-sdk/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { deleteUserNotifications } from "../repositories/deleteUserNotifications.ts";
import { eventDataStringOf } from "../../../services/eventDataStringOf.ts";

/**
 * Outbox consumer of `platform.user.deleted`: deletes the user's notifications.
 *
 * @param context - The context of the consumer.
 * @param event - The event taken from the outbox; other types are skipped.
 * @returns Always `ok`.
 */
export const removeNotificationsOfDeletedUser: IEventConsumer = async (context, event) => {
  const userId = eventDataStringOf(event, "userId");
  if (event.type !== "platform.user.deleted" || userId === undefined) return ok(undefined);
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: (transaction) => deleteUserNotifications(transaction, { userId }),
  });
  return ok(undefined);
};
