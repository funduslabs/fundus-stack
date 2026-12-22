import { skipToken, useQuery, type UseQueryResult } from "@tanstack/react-query";
import type { IFolderDetail } from "../interfaces/IFolderDetail.ts";
import { readFolder } from "../services/readFolder.ts";
import { useSecretsStore } from "./useSecretsStore.ts";

/**
 * A folder and the user's rights on it; it waits without an id.
 *
 * @param id The id of the folder.
 * @returns The query of the folder.
 */
export function useFolderDetail(id: string | undefined): UseQueryResult<IFolderDetail> {
  const { client, keyOf } = useSecretsStore();
  return useQuery({
    queryKey: keyOf("folders", "get", id),
    queryFn: id === undefined ? skipToken : ({ signal }) => readFolder(client, id, signal),
  });
}
