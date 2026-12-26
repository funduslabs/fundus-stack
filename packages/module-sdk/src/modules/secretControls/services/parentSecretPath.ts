/**
 * The path of the folder that contains a folder.
 *
 * @param path The path of a folder, e.g. `/payments/db`.
 * @returns The path of its parent, e.g. `/payments`; `/` for a folder in the root and for the root itself.
 */
export function parentSecretPath(path: string): string {
  const trimmed = path.replace(/\/+$/u, "");
  const slash = trimmed.lastIndexOf("/");
  return slash <= 0 ? "/" : trimmed.slice(0, slash);
}
