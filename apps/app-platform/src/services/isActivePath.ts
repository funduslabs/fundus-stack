/**
 * Whether `path` is the current page or, unless it is `/`, one of its ancestors.
 *
 * @param pathname The path of the current page.
 * @param path The path of a navigation entry.
 * @returns Whether the entry is the page or one of its ancestors.
 */
export function isActivePath(pathname: string, path: string): boolean {
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}
