import type { IFolderResource } from "../interfaces/IFolderResource.ts";

/**
 * The folders a secret source backs.
 *
 * @param folders Every folder the user may list.
 * @param sourceId The id of the source.
 * @returns The folders, by path.
 */
export function foldersOfSource(
  folders: readonly IFolderResource[],
  sourceId: string,
): readonly IFolderResource[] {
  return folders.filter(({ relationships }) => relationships?.source?.data?.id === sourceId);
}
