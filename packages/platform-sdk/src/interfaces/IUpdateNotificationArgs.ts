/** The change of a notification: its read state, the only attribute that changes. */
export interface IUpdateNotificationArgs {
  /** The `etag` of the notification as last read; another change in between is a `412`. */
  readonly etag: string;
  /** Marks it as read (`true`) or unread (`false`). */
  readonly isRead: boolean;
}
