import { ROOT_PATH } from "../constants/ROOT_PATH.ts";

/**
 * The path of a folder in another one.
 *
 * @param parentPath - The path of the folder above.
 * @param name - The name of the folder.
 * @returns The full path.
 */
export function childPathOf(parentPath: string, name: string): string {
  return parentPath === ROOT_PATH ? `${ROOT_PATH}${name}` : `${parentPath}/${name}`;
}
