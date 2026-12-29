import type { INotification } from "@fundusstack/platform-sdk";
import { Button, ScrollArea, toast } from "@fundusstack/module-sdk/components";
import { useNavigate } from "@tanstack/react-router";
import type { JSX } from "react";
import { useMarkNotificationsRead } from "../hooks/useMarkNotificationsRead.ts";
import { useNotificationsText } from "../hooks/useNotificationsText.ts";
import { useUnreadNotifications } from "../hooks/useUnreadNotifications.ts";
import type { INotificationsPanelProps } from "../interfaces/INotificationsPanelProps.ts";
import { NotificationList } from "./NotificationList.tsx";

/**
 * The content of the notifications menu: its title, "Mark all as read"
 * and the list. Opening a notification marks it as read, goes to the page it
 * is about and closes the panel.
 *
 * @param props See {@link INotificationsPanelProps}.
 * @returns The panel.
 */
export function NotificationsPanel({ onClose }: INotificationsPanelProps): JSX.Element {
  const t = useNotificationsText();
  const navigate = useNavigate();
  const unread = useUnreadNotifications();
  const mark = useMarkNotificationsRead();
  const unreadIds = unread.data?.items.map((notification) => notification.id) ?? [];
  const markingIds = mark.isPending ? mark.variables : [];
  const handleMarkRead = (ids: readonly string[]) =>
    mark.mutate(ids, { onError: () => toast(t.fixed("markFailed"), { variant: "error" }) });
  const handleOpen = ({ id, isRead, link }: INotification) => {
    if (!isRead) handleMarkRead([id]);
    if (link === undefined) return;
    void navigate({ to: link });
    onClose();
  };
  return (
    <div className="flex max-h-[min(32rem,80vh)] flex-col">
      <div className="flex items-center justify-between gap-2 border-b border-border-subtle py-2 pr-2 pl-4">
        <h2 className="text-md font-medium">{t.fixed("title")}</h2>
        <Button
          variant="ghost"
          size="sm"
          disabled={unreadIds.length === 0}
          isLoading={mark.isPending && mark.variables.length > 1}
          onClick={() => handleMarkRead(unreadIds)}
        >
          {t.fixed("markAllRead")}
        </Button>
      </div>
      <ScrollArea className="min-h-0 flex-1">
        <NotificationList
          markingIds={markingIds}
          onOpen={handleOpen}
          onMarkRead={(id) => handleMarkRead([id])}
        />
      </ScrollArea>
    </div>
  );
}
