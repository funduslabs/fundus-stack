import type { INotification } from "./INotification.ts";

/** A notification to store; the tenant is that of the transaction, and it starts unread. */
export type INewNotification = Pick<
  INotification,
  "id" | "userId" | "eventId" | "eventType" | "title" | "body" | "link"
>;
