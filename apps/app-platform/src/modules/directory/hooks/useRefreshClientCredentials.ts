import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { useQueryClient } from "@tanstack/react-query";

/**
 * Reads the client credentials of a service account again after a change.
 *
 * @param serviceAccountId The account's id.
 * @returns The function that marks them stale.
 */
export function useRefreshClientCredentials(serviceAccountId: string): () => Promise<void> {
  const { client: _client, ...scope } = usePlatformClient();
  const queryClient = useQueryClient();
  return () =>
    queryClient.invalidateQueries({
      queryKey: platformQueryKey(scope, "serviceAccounts", "credentials", serviceAccountId),
    });
}
