import type { ISecretFolder } from "../interfaces/ISecretFolder.ts";

/**
 * What the events of a folder say about it.
 *
 * @param folder - The folder.
 * @returns The data of the event.
 */
export function folderEventDataOf(folder: ISecretFolder): Record<string, unknown> {
  return {
    secretFolderId: folder.id,
    path: folder.path,
    ...(folder.sourceId === null ? {} : { secretSourceId: folder.sourceId, sourcePath: folder.sourcePath }),
  };
}
