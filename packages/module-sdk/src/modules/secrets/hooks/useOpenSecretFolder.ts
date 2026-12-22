import type { IOpenSecretFolder } from "../interfaces/IOpenSecretFolder.ts";
import { secretFolderAt } from "../services/secretFolderAt.ts";
import { toFolderEntries } from "../services/toFolderEntries.ts";
import { toSecretEntries } from "../services/toSecretEntries.ts";
import { useCanWriteSecrets } from "./useCanWriteSecrets.ts";
import { useSecretsInFolder } from "./useSecretsInFolder.ts";
import { useUsableSecretFolders } from "./useUsableSecretFolders.ts";

/**
 * The content of a folder as far as the user may use it: the folders that
 * lead to usable secrets, then the secrets. The levels inside a secret source
 * are not among the folders; its folder shows the secrets directly in it.
 *
 * @param path The path of the folder.
 * @returns The entries, whether the user may create secrets here, and the state of the requests.
 */
export function useOpenSecretFolder(path: string): IOpenSecretFolder {
  const { data: folders = [], isLoading, error } = useUsableSecretFolders();
  const folder = secretFolderAt(folders, path);
  const canWrite = useCanWriteSecrets(folder?.id);
  const content = useSecretsInFolder(folder === undefined ? undefined : path);
  const { secrets, isSourceUnavailable } = content.data ?? { secrets: [], isSourceUnavailable: false };
  return {
    entries: [...toFolderEntries(folders, path), ...toSecretEntries(secrets)],
    canWrite,
    isLoading: isLoading || content.isLoading,
    isSourceUnavailable,
    error: error ?? content.error,
  };
}
