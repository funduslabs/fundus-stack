import { computeEtag } from "@fundusstack/server";
import { assertDocumentId } from "../../../services/assertDocumentId.ts";
import { assertIfMatch } from "../../../services/assertIfMatch.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Notification } from "../interfaces/Notification.ts";
import type { NotificationReader } from "../interfaces/NotificationReader.ts";
import type { UpdateNotificationRequest } from "../interfaces/UpdateNotificationRequest.ts";
import { toNotificationResource } from "./toNotificationResource.ts";
import { findNotification } from "../repositories/findNotification.ts";
import { setNotificationRead } from "../repositories/setNotificationRead.ts";
import { notificationReaderOf } from "./notificationReaderOf.ts";

/**
 * Marks a notification of the signed-in user as read or unread. A missing
 * one, or one of another user, is `404`, a stale `If-Match` `412`.
 */
export async function updateNotification(
  context: RequestContext,
  input: UpdateNotificationRequest,
): Promise<{ notification: Notification; reader: NotificationReader }> {
  const notificationId = input.path.id;
  const { id, attributes } = input.body.data;
  assertDocumentId({ documentId: id, resourceId: notificationId });
  return withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: async (transaction) => {
      const reader = await notificationReaderOf(context, transaction);
      const key = { userId: reader.userId, notificationId, forUpdate: true };
      const current = await findNotification(transaction, key);
      if (current === undefined) throw notFoundError("The notification");
      const currentEtag = computeEtag(toNotificationResource(current, reader.language));
      assertIfMatch({ ifMatch: input.headers["if-match"], currentEtag });
      const notification = { ...current, read: attributes.read ?? current.read };
      if (notification.read !== current.read) await setNotificationRead(transaction, notification);
      return { notification, reader };
    },
  });
}
