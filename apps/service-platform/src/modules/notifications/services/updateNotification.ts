import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { checkDocumentId, checkIfMatch, computeEtag, type IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { INotification } from "../interfaces/INotification.ts";
import type { INotificationReader } from "../interfaces/INotificationReader.ts";
import type { IUpdateNotificationRequest } from "../interfaces/IUpdateNotificationRequest.ts";
import { toNotificationResource } from "./toNotificationResource.ts";
import { findNotification } from "../repositories/findNotification.ts";
import { setNotificationRead } from "../repositories/setNotificationRead.ts";
import { notificationReaderOf } from "./notificationReaderOf.ts";

/**
 * Marks a notification of the signed-in user as read or unread. A missing
 * one, or one of another user, is `404`, a stale `If-Match` `412`.
 *
 * @param context - The context of the request, with the signed-in user.
 * @param input - The validated request: the id, the `If-Match` and the new `isRead`.
 * @returns The changed notification and its reader, or `404`, `412` or `403`.
 */
export async function updateNotification(
  context: IRequestContext,
  input: IUpdateNotificationRequest,
): Promise<IResult<{ notification: INotification; reader: INotificationReader }, IRequestError>> {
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
      const notification = { ...current, isRead: attributes.isRead ?? current.isRead };
      if (notification.isRead !== current.isRead) await setNotificationRead(transaction, notification);
      return ok({ notification, reader: reader.value });
    },
  });
}
