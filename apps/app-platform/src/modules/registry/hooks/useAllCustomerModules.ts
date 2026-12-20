import type { ICustomerModule } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";

/**
 * Every customer module of the organization in registration order
 * (`GET /organization/customer-modules`, page by page), switched-off ones included.
 *
 * @returns The query; it fails with the error of the first page that could not be read.
 */
export function useAllCustomerModules(): UseQueryResult<ICustomerModule[]> {
  const { client, ...scope } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey(scope, "customerModules", "all"),
    queryFn: async () => {
      const modules: ICustomerModule[] = [];
      for await (const module of client.customerModules.list()) modules.push(valueOrThrow(module));
      return modules;
    },
  });
}
