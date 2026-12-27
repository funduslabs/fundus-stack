import type { IListRowsRequest } from "@fundusstack/server-sdk/http";

/** Which rows of a user's notifications to read. */
export interface INotificationListQuery extends IListRowsRequest {
  /** The receiver. */
  readonly userId: string;
  /** Only read or only unread ones; both when absent. */
  readonly isRead?: boolean | undefined;
}
