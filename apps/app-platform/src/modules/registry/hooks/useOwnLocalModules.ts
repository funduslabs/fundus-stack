import type { ILocalModule } from "@fundusstack/platform-sdk";
import { platformQueryKey, usePlatformClient, valueOrThrow } from "@fundusstack/platform-sdk/react";
import { type UseQueryResult, useQuery } from "@tanstack/react-query";

/**
 * Every local module of the signed-in user by slug (`GET /auth/local-modules`,
 * page by page), switched-off ones included.
 *
 * @param isEnabled Whether to read them: only a user with `platform.develop_modules` may.
 * @returns The query; it fails with the error of the first page that could not be read.
 */
export function useOwnLocalModules(isEnabled: boolean): UseQueryResult<ILocalModule[]> {
  const { client, ...scope } = usePlatformClient();
  return useQuery({
    queryKey: platformQueryKey(scope, "localModules", "all"),
    enabled: isEnabled,
    queryFn: async () => {
      const modules: ILocalModule[] = [];
      for await (const module of client.localModules.list()) modules.push(valueOrThrow(module));
      return modules;
    },
  });
}
