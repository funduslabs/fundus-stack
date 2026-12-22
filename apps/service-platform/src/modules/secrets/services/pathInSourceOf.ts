import { ROOT_PATH } from "../constants/ROOT_PATH.ts";

/**
 * The path a source is asked for: that of the folder it backs, and the path below it.
 *
 * @param sourcePath - The path in the source the folder stands for; `null` counts as its root.
 * @param entryPath - The path below the folder.
 * @returns The full path in the source.
 */
export function pathInSourceOf(sourcePath: string | null, entryPath: string): string {
  if (sourcePath === null || sourcePath === ROOT_PATH) return entryPath;
  return entryPath === ROOT_PATH ? sourcePath : `${sourcePath}${entryPath}`;
}
