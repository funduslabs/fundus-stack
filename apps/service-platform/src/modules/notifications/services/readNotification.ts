import { err, ok, type IResult } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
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
): Promise<IResult<{ notification: Notification; reader: NotificationReader }, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const reader = await notificationReaderOf(context, transaction);
      if (!reader.isOk) return reader;
      const notification = await findNotification(transaction, { userId: reader.value.userId, ...input });
      if (notification === undefined) return err(notFoundError("The notification"));
      return ok({ notification, reader: reader.value });
    },
  });
}
