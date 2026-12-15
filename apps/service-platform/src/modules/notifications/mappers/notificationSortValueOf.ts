import type { Notification } from "../interfaces/Notification.ts";

/** The cursor value of a notification for a sort field. */
export function notificationSortValueOf(notification: Notification, field: string): string {
  return field === "createdAt" ? notification.createdAt.toISOString() : notification.id;
}
