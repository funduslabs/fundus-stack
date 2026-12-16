import type { ApiError } from "@fundusstack/api-client";
import type { IResult } from "@fundusstack/core";
import type { ListOperations, RequestOptions, SortedListInput } from "@fundusstack/api-client";
import type { Notification } from "./Notification.ts";
import type { NotificationFilter } from "./NotificationFilter.ts";
import type { UpdateNotificationInput } from "./UpdateNotificationInput.ts";
import type { VersionedNotification } from "./VersionedNotification.ts";

/**
 * The in-app notifications of the signed-in user, `/auth/notifications`,
 * newest first unless `sort` says otherwise (`createdAt`). The platform
 * derives them from events; no operation creates one. The operations take a
 * session only, so they work with the `moduleFetch` transport; with a server
 * transport the platform answers `401`.
 */
export interface NotificationsResource extends ListOperations<
  SortedListInput<NotificationFilter>,
  Notification
> {
  /** `GET /auth/notifications/{id}`, with its `etag`; another user's is `404`. */
  readonly get: (id: string, options?: RequestOptions) => Promise<IResult<VersionedNotification, ApiError>>;
  /** `PATCH /auth/notifications/{id}` with `If-Match`: marks it as read or unread. */
  readonly update: (
    id: string,
    input: UpdateNotificationInput,
    options?: RequestOptions,
  ) => Promise<IResult<VersionedNotification, ApiError>>;
}
