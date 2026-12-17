import type { INotificationItemProps } from "./INotificationItemProps.ts";

/** Props of {@link NotificationList}. */
export interface INotificationListProps extends Pick<INotificationItemProps, "onOpen" | "onMarkRead"> {
  /** The ids of the notifications being marked as read. */
  readonly markingIds: readonly string[];
}
