import { err, ok, type IResult } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { INotification } from "../interfaces/INotification.ts";
import type { INotificationReader } from "../interfaces/INotificationReader.ts";
import { findNotification } from "../repositories/findNotification.ts";
import { notificationReaderOf } from "./notificationReaderOf.ts";

/**
 * A notification of the signed-in user; a missing one, or one of another user, is `404`.
 *
 * @param context - The context of the request, with the signed-in user.
 * @param input - The id of the notification to read.
 * @returns The notification and its reader, or `404` or `403`.
 */
export async function readNotification(
  context: IRequestContext,
  input: { readonly notificationId: string },
): Promise<IResult<{ notification: INotification; reader: INotificationReader }, IRequestError>> {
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
