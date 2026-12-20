import { platformQueryKey, usePlatformClient } from "@fundusstack/platform-sdk/react";
import { useQueryClient } from "@tanstack/react-query";

/**
 * Reads the modules again after a change of a customer module: the module
 * list, the customer modules and every single one.
 *
 * @returns The function that invalidates them.
 */
export function useInvalidateCustomerModules(): () => Promise<void> {
  const queryClient = useQueryClient();
  const { client: _client, ...scope } = usePlatformClient();
  return async () => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "customerModules") }),
      queryClient.invalidateQueries({ queryKey: platformQueryKey(scope, "modules", "listed") }),
    ]);
  };
}
