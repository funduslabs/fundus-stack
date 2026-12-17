import type { INotificationItemProps } from "./INotificationItemProps.ts";

/** Props of {@link NotificationText}. */
export type INotificationTextProps = Pick<INotificationItemProps, "notification" | "onOpen">;
