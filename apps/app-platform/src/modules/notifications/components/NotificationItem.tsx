import { IconButton } from "@fundusstack/module-sdk/components";
import { Check } from "lucide-react";
import type { JSX } from "react";
import { useNotificationsText } from "../hooks/useNotificationsText.ts";
import type { INotificationItemProps } from "../interfaces/INotificationItemProps.ts";
import { NotificationText } from "./NotificationText.tsx";

/**
 * One notification of the list; an unread one has a dot and a button that
 * marks it as read.
 *
 * @param props See {@link INotificationItemProps}.
 * @returns The list item.
 */
export function NotificationItem({
  notification,
  isMarking,
  onOpen,
  onMarkRead,
}: INotificationItemProps): JSX.Element {
  const t = useNotificationsText();
  const { isRead, title = "" } = notification;
  return (
    <li className="flex gap-3 px-4 py-3">
      <span
        aria-hidden="true"
        className={isRead ? "mt-2 size-2 shrink-0" : "mt-2 size-2 shrink-0 rounded-full bg-accent"}
      />
      <NotificationText notification={notification} onOpen={onOpen} />
      {isRead ? null : (
        <IconButton
          variant="ghost"
          size="sm"
          icon={<Check aria-hidden="true" />}
          label={t("markReadFor", { title })}
          isLoading={isMarking}
          onClick={() => onMarkRead(notification.id)}
        />
      )}
    </li>
  );
}
