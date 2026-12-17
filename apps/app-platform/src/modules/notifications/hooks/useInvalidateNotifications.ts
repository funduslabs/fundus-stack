import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { useQueryClient } from "@tanstack/react-query";
import { useCallback } from "react";

/**
 * Reads the notifications again: the count and the list.
 *
 * @returns The function that invalidates them.
 */
export function useInvalidateNotifications(): () => Promise<void> {
  const queryClient = useQueryClient();
  const { tenantId, principalId } = usePlatformClient();
  return useCallback(
    () =>
      queryClient.invalidateQueries({
        queryKey: platformQueryKey({ tenantId, principalId }, "notifications"),
      }),
    [queryClient, tenantId, principalId],
  );
}
