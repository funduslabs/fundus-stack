import {
  type ApiError,
  jsonApiAccept,
  listQuery,
  signalOption,
  type SortedListInput,
} from "@fundusstack/api-client";
import { err, type IResult, ok } from "@fundusstack/core";
import { listOperations } from "../http/listOperations.ts";
import { malformedAnswer } from "../http/malformedAnswer.ts";
import { readResourcePage } from "../http/readResourcePage.ts";
import { toResource } from "../http/toResource.ts";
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
): IResult<Record<string, string | number>, ApiError> {
  const read = input?.filter?.read;
  const filter = { ...input?.filter, read: read === undefined ? undefined : String(read) };
  return listQuery({ ...input, filter }, after);
}

/** The notification of an answer and its `etag`; an answer without `ETag` is malformed. */
function toVersioned(
  answer: { readonly data: unknown; readonly etag: string | null },
  operation: string,
): IResult<VersionedNotification, ApiError> {
  if (answer.etag === null) return err(malformedAnswer(operation));
  const notification = toResource<Notification>(answer.data, { operation, type: TYPE });
  return notification.isOk ? ok({ ...notification.value, etag: answer.etag }) : notification;
}

/**
 * The in-app notifications of the signed-in user (`/auth/notifications`):
 * list, read one and mark it as read or unread. Session only: the client
 * needs the `moduleFetch` transport.
 */
export function createNotificationsResource(api: PlatformApi): NotificationsResource {
  const operation = "GET /auth/notifications";
  return {
    ...listOperations(async (input, after, signal) => {
      const query = notificationListQuery(input, after);
      if (!query.isOk) return query;
      return readResourcePage(
        () =>
          api.GET("/api/platform/v1/auth/notifications", {
            params: { query: query.value },
            headers: jsonApiAccept,
            ...signalOption(signal),
          }),
        operation,
        (value) => toResource<Notification>(value, { operation, type: TYPE }),
      );
    }),
    get: async (id, options) => {
      const checkedId = requireId(id, "notification");
      if (!checkedId.isOk) return checkedId;
      const of = "GET /auth/notifications/{id}";
      const answer = await readDocument(
        () =>
          api.GET("/api/platform/v1/auth/notifications/{id}", {
            params: { path: { id: checkedId.value } },
            headers: jsonApiAccept,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return answer.isOk ? toVersioned(answer.value, of) : answer;
    },
    update: async (id, { etag, read }, options) => {
      const checkedId = requireId(id, "notification");
      if (!checkedId.isOk) return checkedId;
      const of = "PATCH /auth/notifications/{id}";
      const answer = await readDocument(
        () =>
          api.PATCH("/api/platform/v1/auth/notifications/{id}", {
            params: { path: { id: checkedId.value }, header: { "If-Match": etag } },
            body: { data: { type: TYPE, id, attributes: { read } } },
            headers: jsonApiWrite,
            ...signalOption(options?.signal),
          }),
        of,
      );
      return answer.isOk ? toVersioned(answer.value, of) : answer;
    },
  };
}
