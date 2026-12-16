import { jsonApiAccept, listQuery, signalOption, type SortedListInput } from "@fundusstack/api-client";
import { listOperations, malformedAnswer, readResourcePage, toResource } from "../http/platformJsonApi.ts";
import { readDocument } from "../http/readDocument.ts";
import { requireId } from "../http/requireId.ts";
import type { Notification } from "../interfaces/Notification.ts";
import type { NotificationFilter } from "../interfaces/NotificationFilter.ts";
import type { NotificationsResource } from "../interfaces/NotificationsResource.ts";
import type { PlatformApi } from "../interfaces/PlatformApi.ts";
import type { VersionedNotification } from "../interfaces/VersionedNotification.ts";

/** The JSON:API type of a notification. */
const TYPE = "notifications";

/** The headers of a JSON:API write. */
const jsonApiWrite = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/** The query of one page: `filter[read]` is written as `true` or `false`. */
function notificationListQuery(
  input: SortedListInput<NotificationFilter> | undefined,
  after: string | undefined,
): Record<string, string | number> {
  const read = input?.filter?.read;
  const filter = { ...input?.filter, read: read === undefined ? undefined : String(read) };
  return listQuery({ ...input, filter }, after);
}

/** The notification of an answer and its `etag`; an answer without `ETag` is malformed. */
function toVersioned(
  answer: { readonly data: unknown; readonly etag: string | null },
  operation: string,
): VersionedNotification {
  if (answer.etag === null) throw malformedAnswer(operation);
  return { ...toResource<Notification>(answer.data, { operation, type: TYPE }), etag: answer.etag };
}

/**
 * The in-app notifications of the signed-in user (`/auth/notifications`):
 * list, read one and mark it as read or unread. Session only: the client
 * needs the `moduleFetch` transport.
 */
export function createNotificationsResource(api: PlatformApi): NotificationsResource {
  const operation = "GET /auth/notifications";
  return {
    ...listOperations((input, after, signal) =>
      readResourcePage(
        () =>
          api.GET("/api/platform/v1/auth/notifications", {
            params: { query: notificationListQuery(input, after) },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<Notification>(value, { operation, type: TYPE }),
      ),
    ),
    get: async (id, options) => {
      const of = "GET /auth/notifications/{id}";
      const answer = await readDocument(
        () =>
          api.GET("/api/platform/v1/auth/notifications/{id}", {
            params: { path: { id: requireId(id, "notification") } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return toVersioned(answer, of);
    },
    update: async (id, { etag, read }, options) => {
      const of = "PATCH /auth/notifications/{id}";
      const answer = await readDocument(
        () =>
          api.PATCH("/api/platform/v1/auth/notifications/{id}", {
            params: { path: { id: requireId(id, "notification") }, header: { "If-Match": etag } },
            body: { data: { type: TYPE, id, attributes: { read } } },
            headers: jsonApiWrite,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return toVersioned(answer, of);
    },
  };
}
