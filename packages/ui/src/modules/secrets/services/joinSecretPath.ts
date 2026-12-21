import { secretFolderPrefix } from "./secretFolderPrefix.ts";

/**
 * The path of a folder inside another folder.
 *
 * @param path The path of the outer folder, e.g. `/payments` or `/`.
 * @param name The name of the inner folder, e.g. `db`.
 * @returns The path of the inner folder, e.g. `/payments/db`.
 */
export function joinSecretPath(path: string, name: string): string {
  return `${secretFolderPrefix(path)}${name}`;
}
