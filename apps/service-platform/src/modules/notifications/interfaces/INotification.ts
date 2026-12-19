import type { notificationsNotification } from "../tables/notificationsNotification.ts";

/** A stored notification. */
export type INotification = typeof notificationsNotification.$inferSelect;
