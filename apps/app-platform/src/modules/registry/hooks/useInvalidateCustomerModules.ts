import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { useQueryClient } from "@tanstack/react-query";

/**
 * Reads the customer modules again after a change of one: the list and every single one.
 *
 * @returns The function that invalidates them.
 */
export function useInvalidateCustomerModules(): () => Promise<void> {
  const queryClient = useQueryClient();
  const { client: _client, ...scope } = usePlatformClient();
  return async () => {
    await queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "customerModules") });
  };
}
