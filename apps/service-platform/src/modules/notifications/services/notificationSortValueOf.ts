import type { INotification } from "../interfaces/INotification.ts";

/** The cursor value of a notification for a sort field. */
export function notificationSortValueOf(notification: INotification, field: string): string {
  return field === "createdAt" ? notification.createdAt.toISOString() : notification.id;
}
