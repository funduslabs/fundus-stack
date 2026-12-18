import { err, type IResult, ok } from "@fundusstack/core";
import { checkDocumentId, checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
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
): Promise<IResult<{ notification: Notification; reader: NotificationReader }, IRequestError>> {
  const notificationId = input.path.id;
  const { id, attributes } = input.body.data;
  const document = checkDocumentId({ documentId: id, resourceId: notificationId });
  if (!document.isOk) return document;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const reader = await notificationReaderOf(context, transaction);
      if (!reader.isOk) return reader;
      const key = { userId: reader.value.userId, notificationId, forUpdate: true };
      const current = await findNotification(transaction, key);
      if (current === undefined) return err(notFoundError("The notification"));
      const currentEtag = computeEtag(toNotificationResource(current, reader.value.language));
      const fresh = checkIfMatch({ ifMatch: input.headers["if-match"], currentEtag });
      if (!fresh.isOk) return fresh;
      const notification = { ...current, read: attributes.read ?? current.read };
      if (notification.read !== current.read) await setNotificationRead(transaction, notification);
      return ok({ notification, reader: reader.value });
    },
  });
}
