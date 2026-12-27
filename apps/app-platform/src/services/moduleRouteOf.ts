import { ok, type IResult } from "@fundusstack/platform-sdk/core";
import type { AnyRoute } from "@tanstack/react-router";
import type { IHostModuleRoutes } from "../interfaces/IHostModuleRoutes.ts";
import { modulePagesRoute } from "../routes/modulePagesRoute.tsx";
import { moduleStatusRoute } from "../routes/moduleStatusRoute.tsx";

/**
 * The `/<slug>` route of a module, with the child `$` for any address below
 * it: its pages when it is ready and has some, else a page for its status.
 * Every module of the list keeps its route for the life of the page, and
 * pages once mounted stay, so a later tree never lacks a route the router's
 * matches still point at.
 *
 * @param entry What to mount for the module.
 * @returns The route, or why its pages are refused.
 */
export function moduleRouteOf(entry: IHostModuleRoutes): IResult<AnyRoute, string> {
  const { module, status, platform, pages = [] } = entry;
  if (status === "ready" && platform !== undefined && pages.length > 0) {
    return modulePagesRoute(module.slug, platform, pages);
  }
  return ok(moduleStatusRoute(module, status));
}
