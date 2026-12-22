import { ROOT_PATH } from "../constants/ROOT_PATH.ts";

/**
 * The path in the store of a place below a folder that a source backs.
 *
 * @param folderPath - The path of the folder.
 * @param entryPath - The path below it.
 * @returns The full path in the store.
 */
export function pathInStoreOf(folderPath: string, entryPath: string): string {
  return entryPath === ROOT_PATH ? folderPath : `${folderPath}${entryPath}`;
}
