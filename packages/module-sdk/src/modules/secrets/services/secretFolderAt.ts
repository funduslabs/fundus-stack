import type { ISecretFolderResource } from "../interfaces/ISecretFolderResource.ts";
import { folderPathsTo } from "./folderPathsTo.ts";
import { sourceLabelOf } from "./sourceLabelOf.ts";

/**
 * The folder that holds a path: the folder itself or, for a level inside a
 * secret source, which the platform does not list as a folder, the folder
 * above it that the source backs.
 *
 * @param folders The folders of the platform.
 * @param path The path to open.
 * @returns The folder; `undefined` when none holds the path.
 */
export function secretFolderAt(
  folders: readonly ISecretFolderResource[],
  path: string,
): ISecretFolderResource | undefined {
  const above = folderPathsTo(path);
  const nearest = above.findLast((candidate) =>
    folders.some((folder) => folder.attributes.path === candidate),
  );
  const folder = folders.find((candidate) => candidate.attributes.path === nearest);
  const isInSource = sourceLabelOf(folder).sourceLabel !== undefined;
  return nearest === path || isInSource ? folder : undefined;
}
