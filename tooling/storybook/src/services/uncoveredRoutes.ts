import type { AnyRoute, AnyRouter } from "@tanstack/react-router";

/**
 * The pages of `router` (routes without children: what a URL can show)
 * that none of `paths` opens, by full path (`/servers/$serverId`). An app
 * asserts `[]` in a test, so every route it adds gets a story:
 *
 * ```ts
 * expect(uncoveredRoutes(router, storyPaths)).toEqual([]);
 * ```
 */
export function uncoveredRoutes(router: AnyRouter, paths: Iterable<string>): string[] {
  const covered = new Set<string>();
  for (const path of paths) {
    const [, , found] = router.getMatchedRoutes(new URL(path, "http://story.invalid").pathname);
    if (found !== undefined) covered.add(found.id);
  }
  const routes: AnyRoute[] = Object.values(router.routesById);
  return routes
    .filter(
      (route) => !route.isRoot && Object.keys(route.children ?? {}).length === 0 && !covered.has(route.id),
    )
    .map((route): string => route.fullPath);
}
