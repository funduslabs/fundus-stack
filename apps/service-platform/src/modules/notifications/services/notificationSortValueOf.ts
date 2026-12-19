import type { INotification } from "../interfaces/INotification.ts";

/**
 * The cursor value of a notification for a sort field.
 *
 * @param notification - The notification at the edge of the page.
 * @param field - The sort field; `createdAt`, else the id is used.
 * @returns The creation time as ISO 8601 for `createdAt`, else the id.
 */
export function notificationSortValueOf(notification: INotification, field: string): string {
  return field === "createdAt" ? notification.createdAt.toISOString() : notification.id;
}
