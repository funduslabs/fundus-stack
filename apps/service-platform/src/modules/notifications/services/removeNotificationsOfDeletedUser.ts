import { ok } from "@fundusstack/core";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { IEventConsumer } from "../../../interfaces/IEventConsumer.ts";
import { deleteUserNotifications } from "../repositories/deleteUserNotifications.ts";

/** Outbox consumer of `platform.user.deleted`: deletes the user's notifications. */
export const removeNotificationsOfDeletedUser: IEventConsumer = async (context, event) => {
  const userId = (event.data as Readonly<Record<string, unknown>>)["userId"];
  if (event.type !== "platform.user.deleted" || typeof userId !== "string") return ok(undefined);
  await withTenantTransaction(context, {
    tenantId: event.tenantId,
    work: (transaction) => deleteUserNotifications(transaction, { userId }),
  });
  return ok(undefined);
};
