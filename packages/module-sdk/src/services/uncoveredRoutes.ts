import type { AnyRouter } from "@tanstack/react-router";

/**
 * The pages of `router` (routes without children: what an address can show)
 * that none of `paths` opens, by full path (`/mcp-gateway/servers/$serverId`).
 * A module asserts `[]` in a test, so every route it adds gets a story
 * (policy 06 § 6.4):
 *
 * ```ts
 * const { router } = await createModulePagesRouter({ module, permissions: ["mcp-gateway.use"] });
 * expect(uncoveredRoutes(router, ["/mcp-gateway/servers", "/mcp-gateway/servers/srv_1"])).toEqual([]);
 * ```
 * @param router The router, of `createModulePagesRouter` for a module.
 * @param paths The addresses the stories open, with `/<slug>` and optional search parameters.
 * @returns The full paths of the pages no address opens.
 */
export function uncoveredRoutes(router: AnyRouter, paths: Iterable<string>): string[] {
  const covered = new Set<string>();
  for (const path of paths) {
    const [, , foundRoute] = router.getMatchedRoutes(new URL(path, "http://story.invalid").pathname);
    if (foundRoute !== undefined) covered.add(foundRoute.id);
  }
  return Object.values(router.routesById)
    .filter(
      (route) => !route.isRoot && Object.keys(route.children ?? {}).length === 0 && !covered.has(route.id),
    )
    .map((route) => String(route.fullPath));
}
