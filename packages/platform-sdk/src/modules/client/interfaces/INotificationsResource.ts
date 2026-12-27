import type { IApiError } from "../../api/interfaces/IApiError.ts";
import type { IResult } from "../../core/interfaces/IResult.ts";
import type { IListOperations } from "../../api/interfaces/IListOperations.ts";
import type { IRequestSettings } from "../../api/interfaces/IRequestSettings.ts";
import type { ISortedListSelection } from "../../api/interfaces/ISortedListSelection.ts";
import type { INotification } from "./INotification.ts";
import type { INotificationFilter } from "./INotificationFilter.ts";
import type { IUpdateNotificationArgs } from "./IUpdateNotificationArgs.ts";
import type { IVersionedNotification } from "./IVersionedNotification.ts";

/**
 * The in-app notifications of the signed-in user, `/auth/notifications`,
 * newest first unless `sort` says otherwise (`createdAt`). The platform
 * derives them from events; no operation creates one. The operations take a
 * session only, so they work with the `moduleFetch` transport; with a server
 * transport the platform answers `401`.
 */
export interface INotificationsResource extends IListOperations<
  ISortedListSelection<INotificationFilter>,
  INotification
> {
  /** `GET /auth/notifications/{id}`, with its `etag`; another user's is `404`. */
  readonly get: (
    id: string,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedNotification, IApiError>>;
  /** `PATCH /auth/notifications/{id}` with `If-Match`: marks it as read or unread. */
  readonly update: (
    id: string,
    input: IUpdateNotificationArgs,
    options?: IRequestSettings,
  ) => Promise<IResult<IVersionedNotification, IApiError>>;
}
