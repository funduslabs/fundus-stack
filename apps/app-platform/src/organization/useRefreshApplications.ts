import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { useQueryClient } from "@tanstack/react-query";

/**
 * Reads the applications again after a change or a refused question.
 *
 * @returns The function that invalidates them.
 */
export function useRefreshApplications(): () => Promise<void> {
  const queryClient = useQueryClient();
  const { tenantId, principalId } = usePlatformClient();
  return () =>
    queryClient.invalidateQueries({ queryKey: platformQueryKey({ tenantId, principalId }, "applications") });
}
