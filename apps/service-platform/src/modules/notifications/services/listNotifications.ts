import { type IResult, ok } from "@fundusstack/core";
import { type IListPage, parseFilters, readListPage, type IRequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ListNotificationsRequest } from "../interfaces/ListNotificationsRequest.ts";
import type { Notification } from "../interfaces/Notification.ts";
import type { NotificationReader } from "../interfaces/NotificationReader.ts";
import { notificationSortValueOf } from "./notificationSortValueOf.ts";
import { listNotificationRows } from "../repositories/listNotificationRows.ts";
import { notificationReaderOf } from "./notificationReaderOf.ts";

/**
 * Lists the notifications of the signed-in user, never those of another
 * user, newest first by default, with the reader they are rendered for.
 */
export async function listNotifications(
  context: RequestContext,
  query: ListNotificationsRequest["query"],
): Promise<IResult<{ page: IListPage<Notification>; reader: NotificationReader }, IRequestError>> {
  const read = parseFilters(query)["read"]?.[0];
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const reader = await notificationReaderOf(context, transaction);
      if (!reader.isOk) return reader;
      const { userId } = reader.value;
      const page = await readListPage({
        query,
        sortable: ["createdAt"],
        defaultSort: [{ field: "createdAt", direction: "descending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) =>
          listNotificationRows(transaction, {
            userId,
            read: read === undefined ? undefined : read === "true",
            ...request,
          }),
        valueOf: notificationSortValueOf,
      });
      return page.isOk ? ok({ page: page.value, reader: reader.value }) : page;
    },
  });
}
