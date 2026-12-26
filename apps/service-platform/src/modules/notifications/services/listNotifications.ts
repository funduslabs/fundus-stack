import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type IListPage, parseFilters, readListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IListNotificationsRequest } from "../interfaces/IListNotificationsRequest.ts";
import type { INotification } from "../interfaces/INotification.ts";
import type { INotificationReader } from "../interfaces/INotificationReader.ts";
import { notificationSortValueOf } from "./notificationSortValueOf.ts";
import { listNotificationRows } from "../repositories/listNotificationRows.ts";
import { notificationReaderOf } from "./notificationReaderOf.ts";

/**
 * Lists the notifications of the signed-in user, never those of another
 * user, newest first by default, with the reader they are rendered for.
 *
 * @param context - The context of the request, with the signed-in user.
 * @param query - The query of the request: the `isRead` filter, sort and page.
 * @returns The page and the reader, or `403` for a principal that is no user.
 */
export async function listNotifications(
  context: IRequestContext,
  query: IListNotificationsRequest["query"],
): Promise<IResult<{ page: IListPage<INotification>; reader: INotificationReader }, IRequestError>> {
  const read = parseFilters(query)["isRead"]?.[0];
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
            isRead: read === undefined ? undefined : read === "true",
            ...request,
          }),
        valueOf: notificationSortValueOf,
      });
      return page.isOk ? ok({ page: page.value, reader: reader.value }) : page;
    },
  });
}
