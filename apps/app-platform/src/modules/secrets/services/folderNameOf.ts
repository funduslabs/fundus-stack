/**
 * The name of a folder.
 *
 * @param path The path of the folder, e.g. `/payments/db`.
 * @returns The last segment, e.g. `db`; empty for the root.
 */
export function folderNameOf(path: string): string {
  return path.slice(path.lastIndexOf("/") + 1);
}
