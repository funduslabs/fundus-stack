import { isActivePath } from "./isActivePath.ts";

/**
 * Of the paths of a navigation, the one of the current page: the longest
 * that is the page or one of its ancestors, so `/notes/shared` marks
 * "Shared" and not also "Notebooks" at `/notes`.
 *
 * @param pathname The path of the current page.
 * @param paths The paths of the navigation.
 * @returns The path of the current entry, or `undefined`.
 */
export function currentPathOf(pathname: string, paths: readonly string[]): string | undefined {
  return paths
    .filter((path) => isActivePath(pathname, path))
    .reduce<string | undefined>(
      (longest, path) => (path.length > (longest?.length ?? -1) ? path : longest),
      undefined,
    );
}
