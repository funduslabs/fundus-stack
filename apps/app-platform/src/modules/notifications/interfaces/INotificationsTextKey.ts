import type en from "../locales/en/notifications.json";

/** The key of a text of the notifications in `locales/<language>/notifications.json`, e.g. `markAllRead`. */
export type INotificationsTextKey = keyof typeof en;
