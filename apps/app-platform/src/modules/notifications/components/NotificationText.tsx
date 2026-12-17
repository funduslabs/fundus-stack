import type { JSX } from "react";
import { useHost } from "../../../providers/HostProvider.tsx";
import { formatDateTime } from "../../../services/formatDateTime.ts";
import { useNotificationsText } from "../hooks/useNotificationsText.ts";
import type { INotificationTextProps } from "../interfaces/INotificationTextProps.ts";

/**
 * The title, body and time of a notification; an unread one is bold and
 * says so to screen readers. With a link, the title opens the page it is
 * about.
 *
 * @param props See {@link INotificationTextProps}.
 * @returns The texts.
 */
export function NotificationText({ notification, onOpen }: INotificationTextProps): JSX.Element {
  const t = useNotificationsText();
  const { i18n } = useHost();
  const { title = "", body, link, read, createdAt } = notification;
  return (
    <div className="min-w-0 flex-1">
      <p className={read ? "text-base text-fg" : "text-base font-medium text-fg"}>
        {read ? null : <span className="sr-only">{`${t("unread")}: `}</span>}
        {link === undefined ? (
          title
        ) : (
          <a
            href={link}
            className="focus-ring rounded-xs hover:underline"
            onClick={(event) => {
              event.preventDefault();
              onOpen(notification);
            }}
          >
            {title}
          </a>
        )}
      </p>
      {body === undefined || body === "" ? null : <p className="text-sm text-fg-muted">{body}</p>}
      <p className="text-xs text-fg-muted">
        <time dateTime={createdAt}>{formatDateTime(i18n.language, createdAt)}</time>
      </p>
    </div>
  );
}
