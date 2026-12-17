import { type ListPage, parseFilters } from "@fundusstack/server";
import { readListPage } from "../../../http/serverReaders.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ListNotificationsRequest } from "../interfaces/ListNotificationsRequest.ts";
import type { Notification } from "../interfaces/Notification.ts";
import type { NotificationReader } from "../interfaces/NotificationReader.ts";
import { notificationSortValueOf } from "../mappers/notificationSortValueOf.ts";
import { listNotificationRows } from "../repositories/listNotificationRows.ts";
import { notificationReaderOf } from "./notificationReaderOf.ts";

/**
 * Lists the notifications of the signed-in user, never those of another
 * user, newest first by default, with the reader they are rendered for.
 */
export async function listNotifications(
  context: RequestContext,
  query: ListNotificationsRequest["query"],
): Promise<{ page: ListPage<Notification>; reader: NotificationReader }> {
  const read = parseFilters(query)["read"]?.[0];
  return withTenantTransaction(context, {
    tenantId: requestTenantOf(context).id,
    work: async (transaction) => {
      const reader = await notificationReaderOf(context, transaction);
      const page = await readListPage({
        query,
        sortable: ["createdAt"],
        defaultSort: [{ field: "createdAt", direction: "descending" }],
        timestampFields: ["createdAt"],
        readRows: async (request) =>
          listNotificationRows(transaction, {
            userId: reader.userId,
            read: read === undefined ? undefined : read === "true",
            ...request,
          }),
        valueOf: notificationSortValueOf,
      });
      return { page, reader };
    },
  });
}
