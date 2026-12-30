import { EmptyState } from "@fundusstack/module-sdk/components";
import { BellOff } from "lucide-react";
import type { JSX } from "react";
import { NotificationListSkeleton } from "./NotificationListSkeleton.tsx";
import { useNotificationPages } from "../hooks/useNotificationPages.ts";
import { useNotificationsText } from "../hooks/useNotificationsText.ts";
import type { INotificationListProps } from "../interfaces/INotificationListProps.ts";
import { NotificationItem } from "./NotificationItem.tsx";
import { NotificationsFailed } from "./NotificationsFailed.tsx";
import { ShowOlderButton } from "./ShowOlderButton.tsx";

/**
 * The user's notifications, newest first, with "Show older" while there are
 * more; or that they are loading, could not be read or that there are none.
 *
 * @param props See {@link INotificationListProps}.
 * @returns The list or its state.
 */
export function NotificationList({ markingIds, onOpen, onMarkRead }: INotificationListProps): JSX.Element {
  const t = useNotificationsText();
  const pages = useNotificationPages(true);
  if (pages.isPending) return <NotificationListSkeleton />;
  if (pages.isError) return <NotificationsFailed error={pages.error} onRetry={() => void pages.refetch()} />;
  const notifications = pages.data.pages.flatMap((page) => page.items);
  if (notifications.length === 0) {
    return (
      <EmptyState
        className="p-6"
        icon={<BellOff />}
        title={t.fixed("emptyTitle")}
        description={t.fixed("emptyDescription")}
      />
    );
  }
  return (
    <>
      <ul aria-label={t("title")} className="divide-y divide-border-subtle">
        {notifications.map((notification) => (
          <NotificationItem
            key={notification.id}
            notification={notification}
            isMarking={markingIds.includes(notification.id)}
            onOpen={onOpen}
            onMarkRead={onMarkRead}
          />
        ))}
      </ul>
      {pages.hasNextPage ? (
        <ShowOlderButton isLoading={pages.isFetchingNextPage} onClick={() => void pages.fetchNextPage()} />
      ) : null}
    </>
  );
}
