import {
  AppShellTopBarItem,
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@fundusstack/module-sdk/components";
import { Bell } from "lucide-react";
import { type JSX, useState } from "react";
import { UNREAD_LIMIT } from "../constants/UNREAD_LIMIT.ts";
import { useNotificationsText } from "../hooks/useNotificationsText.ts";
import { useNotificationUpdates } from "../hooks/useNotificationUpdates.ts";
import { useUnreadNotifications } from "../hooks/useUnreadNotifications.ts";
import { NotificationsPanel } from "./NotificationsPanel.tsx";

/**
 * The bell in the top bar with the number of unread notifications, which
 * opens their list. It follows the realtime channel and reads again whenever
 * the page becomes visible, since the channel may lose an announcement.
 *
 * @returns The top bar item and its panel.
 */
export function NotificationsMenu(): JSX.Element {
  const t = useNotificationsText();
  const [isOpen, setIsOpen] = useState(false);
  const unread = useUnreadNotifications();
  useNotificationUpdates();
  const items = unread.data?.items.length ?? 0;
  const count = unread.data?.after === undefined ? items : UNREAD_LIMIT;
  const label = count === 0 ? t("menuLabel") : t("menuLabelUnread", { count: count > 99 ? "99+" : count });
  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <AppShellTopBarItem shape="round" count={count} aria-label={label}>
          <span className="flex size-8 items-center justify-center text-fg-muted group-hover/item:text-fg">
            <Bell aria-hidden="true" className="size-4" />
          </span>
        </AppShellTopBarItem>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-96 max-w-[calc(100vw-2rem)] p-0" aria-label={t("title")}>
        <NotificationsPanel onClose={() => setIsOpen(false)} />
      </PopoverContent>
    </Popover>
  );
}
