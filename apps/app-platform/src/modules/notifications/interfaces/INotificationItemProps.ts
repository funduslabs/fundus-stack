import type { Notification } from "@fundusstack/platform-sdk";

/** Props of {@link NotificationItem}. */
export interface INotificationItemProps {
  /** The notification, in the user's language. */
  readonly notification: Notification;
  /** Whether it is being marked as read. */
  readonly isMarking: boolean;
  /** Opens the page it is about and marks it as read. */
  readonly onOpen: (notification: Notification) => void;
  /** Marks it as read. */
  readonly onMarkRead: (id: string) => void;
}
