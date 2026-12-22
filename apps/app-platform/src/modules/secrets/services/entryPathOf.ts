/**
 * The path of a level inside a secret source.
 *
 * @param folderPath The path of the folder the source backs, e.g. `/vault`.
 * @param path The path of the level, e.g. `/vault/db`.
 * @returns The path below the folder, e.g. `/db`; `/` for the folder itself.
 */
export function entryPathOf(folderPath: string, path: string): string {
  const below = path.slice(folderPath.length);
  return below === "" ? "/" : below;
}
