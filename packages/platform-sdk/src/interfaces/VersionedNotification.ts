import type { Notification } from "./Notification.ts";

/** A notification with the `ETag` that marking it as read or unread needs. */
export type VersionedNotification = Notification & {
  /** The strong `ETag` of the answer; pass it to `update`. */
  readonly etag: string;
};
