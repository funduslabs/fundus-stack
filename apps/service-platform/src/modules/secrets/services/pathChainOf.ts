import { ROOT_PATH } from "../constants/ROOT_PATH.ts";

/**
 * The paths of a folder and of every folder above it, from which it
 * inherits rights.
 *
 * @param path - The path of the folder.
 * @returns The paths, the root first.
 */
export function pathChainOf(path: string): string[] {
  if (path === ROOT_PATH) return [ROOT_PATH];
  const segments = path.slice(1).split("/");
  return [ROOT_PATH, ...segments.map((_segment, index) => `/${segments.slice(0, index + 1).join("/")}`)];
}
