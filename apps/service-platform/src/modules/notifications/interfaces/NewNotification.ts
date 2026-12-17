import type { Notification } from "./Notification.ts";

/** A notification to store; the tenant is that of the transaction, and it starts unread. */
export type NewNotification = Pick<
  Notification,
  "id" | "userId" | "eventId" | "eventType" | "title" | "body" | "link"
>;
