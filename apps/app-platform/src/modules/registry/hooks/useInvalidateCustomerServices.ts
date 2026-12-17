import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { useQueryClient } from "@tanstack/react-query";

/**
 * Reads the customer services again after a change: the list and every
 * single service.
 *
 * @returns The function that invalidates them.
 */
export function useInvalidateCustomerServices(): () => Promise<void> {
  const queryClient = useQueryClient();
  const { client: _client, ...scope } = usePlatformClient();
  return () => queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "customerServices") });
}
