import type { ISecretPickerEntry } from "../../secretControls/interfaces/ISecretPickerEntry.ts";
import { skipToken, useQuery, type UseQueryResult } from "@tanstack/react-query";
import type { ISecretFolderResource } from "../interfaces/ISecretFolderResource.ts";
import type { ISourceAnswer } from "../interfaces/ISourceAnswer.ts";
import { readSecretLevel } from "../services/readSecretLevel.ts";
import { useSecretStore } from "./useSecretStore.ts";

/**
 * What is directly at a path and the user may use.
 *
 * @param folder The folder that holds the path; `undefined` for a path without usable secrets, which is not read.
 * @param path The path.
 * @returns The query of the entries, or of the problem of their secret source.
 */
export function useSecretLevel(
  folder: ISecretFolderResource | undefined,
  path: string,
): UseQueryResult<ISourceAnswer<ISecretPickerEntry>> {
  const { client, keyOf } = useSecretStore();
  return useQuery({
    queryKey: keyOf("level", folder?.id, path),
    queryFn:
      folder === undefined ? skipToken : ({ signal }) => readSecretLevel({ client, folder, path, signal }),
    placeholderData: () => undefined,
  });
}
