import { createRouter } from "@tanstack/react-router";
import type { ICreatedHostRouter } from "../interfaces/ICreatedHostRouter.ts";
import type { ICreateHostRouterArgs } from "../interfaces/ICreateHostRouterArgs.ts";
import type { IHostRouterContext } from "../interfaces/IHostRouterContext.ts";
import { NotFoundPage } from "../components/NotFoundPage.tsx";
import { assembleRouteTree } from "./assembleRouteTree.ts";
import { moduleRoutesOf } from "./moduleRoutesOf.ts";

/**
 * The router of the console: the host's own pages below the layout, and
 * each module's pages below `/<slug>` (`mountModules`). Any other path is
 * not found, the address of a module that is not enabled for the user
 * among them.
 *
 * @param args The query client, the modules to mount at once and the history.
 * @returns The router and the modules whose pages it refused.
 */
export function createHostRouter(args: ICreateHostRouterArgs): ICreatedHostRouter {
  const context: IHostRouterContext = { queryClient: args.queryClient };
  const { routes, refused } = moduleRoutesOf(args.modules ?? [], context);
  const router = createRouter({
    routeTree: assembleRouteTree(routes),
    context,
    defaultNotFoundComponent: NotFoundPage,
    notFoundMode: "fuzzy",
    defaultPreload: "intent",
    ...(args.history === undefined ? {} : { history: args.history }),
  });
  return { router, refused };
}
