import type { ListRowsRequest } from "@fundusstack/server";

/** Which rows of a user's notifications to read. */
export interface NotificationListQuery extends ListRowsRequest {
  /** The receiver. */
  readonly userId: string;
  /** Only read or only unread ones; both when absent. */
  readonly read?: boolean | undefined;
}
