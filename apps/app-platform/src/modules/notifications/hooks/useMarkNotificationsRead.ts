import { usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseMutationResult, useMutation } from "@tanstack/react-query";
import { useInvalidateNotifications } from "./useInvalidateNotifications.ts";

/**
 * Marks notifications as read, each with the `ETag` it has now
 * (`GET`, then `PATCH /auth/notifications/{id}`), and reads the count and
 * the list again, also after a failure.
 *
 * @returns The mutation; it takes the ids.
 */
export function useMarkNotificationsRead(): UseMutationResult<void, Error, readonly string[]> {
  const { client } = usePlatformClient();
  const invalidate = useInvalidateNotifications();
  return useMutation({
    mutationFn: async (ids) => {
      await Promise.all(
        ids.map(async (id) => {
          const { etag } = valueOrThrow(await client.notifications.get(id));
          valueOrThrow(await client.notifications.update(id, { etag, isRead: true }));
        }),
      );
    },
    onSettled: invalidate,
  });
}
