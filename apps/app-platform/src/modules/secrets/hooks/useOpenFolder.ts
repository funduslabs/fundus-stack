import type { IOpenFolderState } from "../interfaces/IOpenFolderState.ts";
import { openFolderAt } from "../services/openFolderAt.ts";
import { useFolderDetail } from "./useFolderDetail.ts";
import { useSecretFolders } from "./useSecretFolders.ts";

/**
 * The folder at a path with the user's rights on it.
 *
 * @param path The path to open.
 * @returns The folder, or that it is read, failed or is not there.
 */
export function useOpenFolder(path: string): IOpenFolderState {
  const folders = useSecretFolders();
  const found = folders.data === undefined ? undefined : openFolderAt(folders.data, path);
  const detail = useFolderDetail(found?.folder?.id);
  // The rights decide what the page offers, so it waits for them; without them it offers nothing.
  const isPending = folders.isPending || detail.isLoading;
  const { rights = [], etag = "" } = detail.data ?? {};
  return {
    open: found === undefined || isPending ? undefined : { ...found, rights, etag },
    isPending,
    error: folders.error,
    retry: () => void folders.refetch(),
  };
}
