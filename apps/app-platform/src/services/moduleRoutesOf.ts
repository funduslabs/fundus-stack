import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type AnyRoute, createMemoryHistory, createRouter } from "@tanstack/react-router";
import type { IHostModuleRoutes } from "../interfaces/IHostModuleRoutes.ts";
import type { IHostRouterContext } from "../interfaces/IHostRouterContext.ts";
import type { IModuleRoutes } from "../interfaces/IModuleRoutes.ts";
import type { IRefusedModule } from "../interfaces/IRefusedModule.ts";
import { assembleRouteTree } from "./assembleRouteTree.ts";
import { moduleRouteOf } from "./moduleRouteOf.ts";

/**
 * The `/<slug>` routes of these modules. A module whose pages leave
 * `/<slug>` or break the tree (duplicate ids) is refused and shown as
 * defective, instead of taking the console down.
 *
 * @param modules What to mount for each module.
 * @param context The context of the router, for the check of the tree.
 * @returns The routes and the refused modules.
 */
export function moduleRoutesOf(
  modules: readonly IHostModuleRoutes[],
  context: IHostRouterContext,
): IModuleRoutes {
  const refused: IRefusedModule[] = [];
  const shown = modules.map((entry): IHostModuleRoutes => {
    const checked = checkedRoutesOf([entry], context);
    if (checked.isOk) return entry;
    refused.push({ slug: entry.module.slug, reason: checked.error });
    return { module: entry.module, status: "defective" };
  });
  const checked = checkedRoutesOf(shown, context);
  // Each module fits on its own, so they fit together: the slugs differ.
  return { routes: checked.isOk ? checked.value : [], refused };
}

/** The routes of these modules, once a router could read the tree with them, or why it cannot. */
function checkedRoutesOf(
  modules: readonly IHostModuleRoutes[],
  context: IHostRouterContext,
): IResult<AnyRoute[], string> {
  const routes: AnyRoute[] = [];
  for (const entry of modules) {
    const route = moduleRouteOf(entry);
    if (!route.isOk) return err(route.error);
    routes.push(route.value);
  }
  try {
    // Reading the tree finds duplicate ids and paths before the router does.
    createRouter({ routeTree: assembleRouteTree(routes), context, history: createMemoryHistory() });
  } catch (error) {
    return err(`its pages break the route tree: ${String(error)}`);
  }
  return ok(routes);
}
