import type { IOpenSecretFolder } from "../interfaces/IOpenSecretFolder.ts";
import { secretFolderAt } from "../services/secretFolderAt.ts";
import { sourceLabelOf } from "../services/sourceLabelOf.ts";
import { toFolderEntries } from "../services/toFolderEntries.ts";
import { useCanWriteSecrets } from "./useCanWriteSecrets.ts";
import { useSecretLevel } from "./useSecretLevel.ts";
import { useUsableSecretFolders } from "./useUsableSecretFolders.ts";

/**
 * The content of a folder as far as the user may use it: the folders that
 * lead to usable secrets, then the secrets. Inside a secret source, both come
 * from the source, level by level.
 *
 * @param path The path of the folder.
 * @returns The entries, whether the user may create secrets here, and the state of the requests.
 */
export function useOpenSecretFolder(path: string): IOpenSecretFolder {
  const { data: folders = [], isLoading, error } = useUsableSecretFolders();
  const folder = secretFolderAt(folders, path);
  const isInSource = sourceLabelOf(folder).sourceLabel !== undefined;
  // A folder that a source backs is read-only, whatever rights the user holds on it.
  const canWrite = useCanWriteSecrets(isInSource ? undefined : folder?.id);
  const level = useSecretLevel(folder, path);
  return {
    entries: [...toFolderEntries(folders, path), ...(level.data?.items ?? [])],
    canWrite,
    isInSource,
    isLoading: isLoading || level.isLoading,
    sourceProblem: level.data?.problem,
    error: error ?? level.error,
  };
}
