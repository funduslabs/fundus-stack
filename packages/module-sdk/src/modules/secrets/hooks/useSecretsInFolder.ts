import { skipToken, useQuery, type UseQueryResult } from "@tanstack/react-query";
import type { ISecretList } from "../interfaces/ISecretList.ts";
import { listSecretsOfSource } from "../services/listSecretsOfSource.ts";
import { readSecrets } from "../services/readSecrets.ts";
import { useSecretStore } from "./useSecretStore.ts";

/**
 * The secrets directly in a folder that the user may use.
 *
 * @param path The path of the folder; `undefined` for one without usable secrets, which is not read.
 * @returns The query of the secrets, by name.
 */
export function useSecretsInFolder(path: string | undefined): UseQueryResult<ISecretList> {
  const { client, keyOf } = useSecretStore();
  return useQuery({
    queryKey: keyOf("folder", path),
    queryFn:
      path === undefined
        ? skipToken
        : ({ signal }) => {
            const query = { "filter[path]": path, "filter[right]": "use" } as const;
            return listSecretsOfSource(readSecrets({ client, query, signal }));
          },
    placeholderData: () => undefined,
  });
}
