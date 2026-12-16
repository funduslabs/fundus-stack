/** `filter[…]` of `notifications.list`. */
export interface NotificationFilter {
  /** Only the read ones (`true`) or only the unread ones (`false`). */
  readonly read?: boolean;
}
