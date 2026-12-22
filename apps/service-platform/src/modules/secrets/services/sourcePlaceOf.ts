import { ROOT_PATH } from "../constants/ROOT_PATH.ts";
import type { ISourceFolder } from "../interfaces/ISourceFolder.ts";
import type { ISourcePlace } from "../interfaces/ISourcePlace.ts";

/**
 * Where a path of the store is inside the source that backs one of its folders.
 *
 * @param found - The folder at the path or above it, with its source.
 * @param path - The path.
 * @returns The place.
 */
export function sourcePlaceOf(found: ISourceFolder, path: string): ISourcePlace {
  const below = path.slice(found.folder.path.length);
  return { ...found, entryPath: below === "" ? ROOT_PATH : below };
}
