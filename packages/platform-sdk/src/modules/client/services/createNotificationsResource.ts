import type { IApiError } from "../../api/interfaces/IApiError.ts";
import { jsonApiAccept } from "../../api/constants/jsonApiAccept.ts";
import { listQuery } from "../../api/services/listQuery.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import { signalOption } from "../../api/services/signalOption.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import { err } from "../../core/services/err.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import { ok } from "../../core/services/ok.ts";
import { listOperations } from "./listOperations.ts";
import { malformedAnswer } from "../errors/malformedAnswer.ts";
import { readResourcePage } from "./readResourcePage.ts";
import { toResource } from "./toResource.ts";
import { readDocument } from "./readDocument.ts";
import { requireId } from "./requireId.ts";
import type { IChangeRequest } from "../interfaces/IChangeRequest.ts";
import type { INotificationFilter } from "../interfaces/INotificationFilter.ts";
import type { INotificationsResource } from "../interfaces/INotificationsResource.ts";
import type { IPlatformApi } from "../interfaces/IPlatformApi.ts";
import type { IUpdateNotificationArgs } from "../interfaces/IUpdateNotificationArgs.ts";
import type { IVersionedNotification } from "../interfaces/IVersionedNotification.ts";
import { notificationSchema } from "../schemas/notificationSchema.ts";

/** The JSON:API type of a notification. */
const TYPE = "notifications";

/** The headers of a JSON:API write. */
const JSON_API_WRITE = { ...jsonApiAccept, "content-type": "application/vnd.api+json" } as const;

/** The query of one page: `filter[isRead]` is written as `true` or `false`. */
function notificationListQuery(
  input: ISortedListSelection<INotificationFilter> | undefined,
  after: string | undefined,
): IResult<Record<string, string | number>, IApiError> {
  const isRead = input?.filter?.isRead;
  const filter = { ...input?.filter, isRead: isRead === undefined ? undefined : String(isRead) };
  return listQuery({ ...input, filter }, after);
}

/** The notification of an answer and its `etag`; an answer without `ETag` is malformed. */
function toVersioned(
  answer: { readonly data: unknown; readonly etag: string | null },
  operation: string,
): IResult<IVersionedNotification, IApiError> {
  if (answer.etag === null) return err(malformedAnswer(operation));
  const notification = toResource(answer.data, { operation, type: TYPE, schema: notificationSchema });
  return notification.isOk ? ok({ ...notification.value, etag: answer.etag }) : notification;
}

/**
 * The in-app notifications of the signed-in user (`/auth/notifications`):
 * list, read one and mark it as read or unread. Session only: the client
 * needs the `moduleFetch` transport.
 *
 * @param api - The platform API the requests go through.
 * @returns The notifications resource.
 */
export function createNotificationsResource(api: IPlatformApi): INotificationsResource {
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
        (value) => toResource(value, { operation, type: TYPE, schema: notificationSchema }),
      );
    }),
    get: (id, options) => getNotification(api, id, options),
    update: (id, input, options) => updateNotification(api, { id, input, options }),
  };
}

/** `GET /auth/notifications/{id}`: one notification of the signed-in user, with its `etag`. */
async function getNotification(
  api: IPlatformApi,
  id: string,
  options: IRequestSettings | undefined,
): Promise<IResult<IVersionedNotification, IApiError>> {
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
}

/** `PATCH /auth/notifications/{id}` with `If-Match`: marks a notification as read or unread. */
async function updateNotification(
  api: IPlatformApi,
  request: IChangeRequest<IUpdateNotificationArgs>,
): Promise<IResult<IVersionedNotification, IApiError>> {
  const { id, input, options } = request;
  const checkedId = requireId(id, "notification");
  if (!checkedId.isOk) return checkedId;
  const of = "PATCH /auth/notifications/{id}";
  const answer = await readDocument(
    () =>
      api.PATCH("/api/platform/v1/auth/notifications/{id}", {
        params: { path: { id: checkedId.value }, header: { "If-Match": input.etag } },
        body: { data: { type: TYPE, id, attributes: { isRead: input.isRead } } },
        headers: JSON_API_WRITE,
        ...signalOption(options?.signal),
      }),
    of,
  );
  return answer.isOk ? toVersioned(answer.value, of) : answer;
}
