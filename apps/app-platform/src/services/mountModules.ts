import type { ICreatedHostRouter } from "../interfaces/ICreatedHostRouter.ts";
import type { IHostModuleRoutes } from "../interfaces/IHostModuleRoutes.ts";
import type { IMountedModules } from "../interfaces/IMountedModules.ts";
import { assembleRouteTree } from "./assembleRouteTree.ts";
import { moduleRoutesOf } from "./moduleRoutesOf.ts";

/**
 * Replaces the modules' pages of a running router, for a module that
 * arrived later or plugins that changed, and matches the current address
 * again; the host's own pages keep their state. Every route id of the old
 * tree is in the new one (`moduleRouteOf`), so a load in flight finds its
 * routes. Await `mounted` before the next change of the router.
 *
 * @param router A router of `createHostRouter`.
 * @param modules What to mount for each module.
 * @returns The modules whose pages the router refused, at once, and when the new tree is in place.
 */
export function mountModules(
  router: ICreatedHostRouter["router"],
  modules: readonly IHostModuleRoutes[],
): IMountedModules {
  const { routes, refused } = moduleRoutesOf(modules, router.options.context);
  const mounted = async (): Promise<void> => {
    assembleRouteTree(routes);
    // The root is the same route object as before, so `router.update` would keep the
    // tree it read: the router reads the tree again, right after it was assembled.
    router.setRoutes(router.buildRouteTree());
    await router.invalidate();
  };
  return { refused, mounted };
}
