/**
 * The name of a folder: the last segment of its path.
 *
 * @param path - The path of the folder.
 * @returns The name; empty for the root.
 */
export function folderNameOf(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1);
}
