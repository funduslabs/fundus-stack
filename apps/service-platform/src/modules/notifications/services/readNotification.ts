import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Notification } from "../interfaces/Notification.ts";
import type { NotificationReader } from "../interfaces/NotificationReader.ts";
import { findNotification } from "../repositories/findNotification.ts";
import { notificationReaderOf } from "./notificationReaderOf.ts";

/** A notification of the signed-in user; a missing one, or one of another user, is `404`. */
export async function readNotification(
  context: RequestContext,
  input: { readonly notificationId: string },
): Promise<{ notification: Notification; reader: NotificationReader }> {
  return withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: async (transaction) => {
      const reader = await notificationReaderOf(context, transaction);
      const notification = await findNotification(transaction, { userId: reader.userId, ...input });
      if (notification === undefined) throw notFoundError("The notification");
      return { notification, reader };
    },
  });
}
