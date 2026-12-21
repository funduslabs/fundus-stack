/**
 * The path of a secret folder as the prefix of a name in it: with one slash at the end.
 *
 * @param path The path of the folder, e.g. `/payments/db` or `/`.
 * @returns The prefix, e.g. `/payments/db/` or `/`.
 */
export function secretFolderPrefix(path: string): string {
  return path.endsWith("/") ? path : `${path}/`;
}
