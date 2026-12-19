/** `filter[…]` of `notifications.list`. */
export interface INotificationFilter {
  /** Only the read ones (`true`) or only the unread ones (`false`). */
  readonly isRead?: boolean;
}
