import { useQuery, type UseQueryResult } from "@tanstack/react-query";
import type { ISecretFolderResource } from "../interfaces/ISecretFolderResource.ts";
import { readSecretFolders } from "../services/readSecretFolders.ts";
import { useSecretStore } from "./useSecretStore.ts";

/**
 * Every folder whose secrets the user may use.
 *
 * @returns The query of the folders, by path.
 */
export function useUsableSecretFolders(): UseQueryResult<readonly ISecretFolderResource[]> {
  const { client, keyOf } = useSecretStore();
  return useQuery({
    queryKey: keyOf("folders", "use"),
    queryFn: ({ signal }) => readSecretFolders({ client, query: { "filter[right]": "use" }, signal }),
    placeholderData: () => undefined,
  });
}
