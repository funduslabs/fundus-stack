import type { INotification, IPlatformPage } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";
import { UNREAD_LIMIT } from "../constants/UNREAD_LIMIT.ts";

/**
 * The signed-in user's unread notifications, newest first, up to
 * {@link UNREAD_LIMIT} (`GET /auth/notifications?filter[isRead]=false`); `after`
 * is set when there are more. Read again whenever the page becomes visible,
 * since the realtime channel may have lost an announcement meanwhile.
 *
 * @returns The query of the first page of unread notifications.
 */
export function useUnreadNotifications(): UseQueryResult<IPlatformPage<INotification>> {
  const { client, ...scope } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey(scope, "notifications", "unread"),
    queryFn: async ({ signal }) =>
      valueOrThrow(
        await client.notifications.page({ filter: { isRead: false }, pageSize: UNREAD_LIMIT, signal }),
      ),
    refetchOnWindowFocus: "always",
    // Once more, not three times: the bell should not wait seconds to show that it failed.
    retry: 1,
  });
}
