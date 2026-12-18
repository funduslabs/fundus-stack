import type { INotification, IPlatformPage } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type InfiniteData, type UseInfiniteQueryResult, useInfiniteQuery } from "@tanstack/react-query";
import { NOTIFICATION_PAGE_SIZE } from "../constants/NOTIFICATION_PAGE_SIZE.ts";

/**
 * The signed-in user's notifications, read and unread, newest first, page by
 * page (`GET /auth/notifications`): `fetchNextPage()` reads older ones. Read
 * again whenever the page becomes visible.
 *
 * @param isEnabled Whether to read them; the list is read only while it is open.
 * @returns The infinite query of the pages.
 */
export function useNotificationPages(
  isEnabled: boolean,
): UseInfiniteQueryResult<InfiniteData<IPlatformPage<INotification>, string | undefined>> {
  const { client, ...scope } = usePlatformClient();
  return useInfiniteQuery<
    IPlatformPage<INotification>,
    Error,
    InfiniteData<IPlatformPage<INotification>, string | undefined>,
    readonly unknown[],
    string | undefined
  >({
    queryKey: platformQueryKey(scope, "notifications", "all"),
    queryFn: async ({ pageParam, signal }) =>
      valueOrThrow(
        await client.notifications.page({
          pageSize: NOTIFICATION_PAGE_SIZE,
          ...(pageParam === undefined ? {} : { after: pageParam }),
          signal,
        }),
      ),
    initialPageParam: undefined,
    getNextPageParam: (page) => page.after,
    enabled: isEnabled,
    refetchOnWindowFocus: "always",
    // Once more, not three times: the bell should not wait seconds to show that it failed.
    retry: 1,
  });
}
