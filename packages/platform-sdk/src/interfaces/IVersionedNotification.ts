import type { INotification } from "./INotification.ts";

/** A notification with the `ETag` that marking it as read or unread needs. */
export type IVersionedNotification = INotification & {
  /** The strong `ETag` of the answer; pass it to `update`. */
  readonly etag: string;
};
