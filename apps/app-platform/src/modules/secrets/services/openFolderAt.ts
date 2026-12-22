import type { IFolderResource } from "../interfaces/IFolderResource.ts";
import type { IOpenFolder } from "../interfaces/IOpenFolder.ts";
import { entryPathOf } from "./entryPathOf.ts";
import { folderPathsTo } from "./folderPathsTo.ts";

/**
 * What is at a path: a folder of the internal store, a level of the secret
 * source that backs the folder or one above it, or a folder that only leads
 * to others the user may list.
 *
 * @param folders Every folder the user may list.
 * @param path The path to open.
 * @returns The folder, without the rights; `undefined` when there is nothing the user may see.
 */
export function openFolderAt(
  folders: readonly IFolderResource[],
  path: string,
): Omit<IOpenFolder, "rights" | "etag"> | undefined {
  const byPath = new Map(folders.map((folder) => [folder.attributes.path, folder]));
  const nearest = folderPathsTo(path).findLast((candidate) => byPath.has(candidate));
  const folder = byPath.get(nearest);
  if (folder?.attributes.sourceName !== undefined)
    return { path, folders, folder, entryPath: entryPathOf(nearest ?? "/", path) };
  if (nearest === path) return { path, folders, folder, entryPath: undefined };
  const isOnTheWay =
    path === "/" || folders.some((candidate) => candidate.attributes.path?.startsWith(`${path}/`));
  return isOnTheWay ? { path, folders, folder: undefined, entryPath: undefined } : undefined;
}
