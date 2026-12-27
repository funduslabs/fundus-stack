import { err, FundusError, ok, type IResult } from "@fundusstack/platform-sdk/core";
import { type AnyRoute, createRoute, Outlet } from "@tanstack/react-router";
import type { ReactNode } from "react";
import type { ICreateModulePagesRouteArgs } from "../interfaces/ICreateModulePagesRouteArgs.ts";
import { PlatformProvider } from "../PlatformContext.tsx";
import { fieldOf } from "./fieldOf.ts";

/**
 * The route `/<slug>` of a module with the pages of its plugins of
 * `platformRoutes` as children: it puts the module's platform object into the
 * router context (`context.platform` in loaders) and renders the children
 * inside its `PlatformProvider` (`usePlatform()` in components). Pages are
 * mounted only below `/<slug>`: any route, at any depth, that is not a child
 * of the route it was created below is refused, as is a page that is not a
 * function or throws.
 * @param args The host's layout route, the module's platform object and its pages.
 * @returns The route, or why a page is refused.
 */
export function createModulePagesRoute({
  parentRoute,
  platform,
  pages,
}: ICreateModulePagesRouteArgs): IResult<AnyRoute, FundusError> {
  const { slug } = platform.module;
  const moduleRoute = createRoute({
    getParentRoute: () => parentRoute,
    path: slug,
    beforeLoad: () => ({ platform }),
    component: function ModuleOutlet(): ReactNode {
      return (
        <PlatformProvider platform={platform}>
          <Outlet />
        </PlatformProvider>
      );
    },
  });
  const children: AnyRoute[] = [];
  for (const createRoutes of pages) {
    const created = createRoutesOf(createRoutes, moduleRoute, slug);
    if (!created.isOk) return created;
    const routes = created.value;
    if (!Array.isArray(routes))
      return err(new FundusError("invalid_config", `The routes of ${slug} are not a list.`));
    if (!areChildrenOf(moduleRoute, routes)) {
      return err(
        new FundusError(
          "invalid_config",
          `Every route of ${slug} must be a child of the route the host passes to it.`,
        ),
      );
    }
    children.push(...routes);
  }
  return ok(moduleRoute.addChildren(children));
}

/** Calls a loaded page with the module route; an error if it is not a function or throws. */
function createRoutesOf(page: unknown, moduleRoute: AnyRoute, slug: string): IResult<unknown, FundusError> {
  if (typeof page !== "function") {
    return err(
      new FundusError("invalid_config", `A plugin of platform.routes of ${slug} did not load a function.`),
    );
  }
  try {
    // A loaded page is a plain function, so the module route is passed as it is: TanStack
    // Router cannot type a route whose children are added at runtime, and its context
    // gains `platform` in `beforeLoad`, which makes it the `ModuleParentRoute` modules get.
    const routes: unknown = page(moduleRoute);
    return ok(routes);
  } catch (error) {
    return err(
      new FundusError("invalid_config", `The routes of ${slug} could not be created: ${String(error)}`),
    );
  }
}

/**
 * Whether every route in `children`, at any depth, is a non-root route whose
 * `getParentRoute` returns the route it is a child of.
 */
function areChildrenOf(parent: unknown, children: readonly unknown[]): children is AnyRoute[] {
  return children.every((child) => {
    if (!isChildRouteOf(parent, child)) return false;
    const grandchildren = fieldOf(child, "children");
    if (typeof grandchildren !== "object" || grandchildren === null) return true;
    return areChildrenOf(child, Array.isArray(grandchildren) ? grandchildren : Object.values(grandchildren));
  });
}

/** Whether `child` is a non-root route whose `getParentRoute` returns `parent`. */
function isChildRouteOf(parent: unknown, child: unknown): child is object {
  if (typeof child !== "object" || child === null || fieldOf(child, "isRoot") !== false) return false;
  const options = fieldOf(child, "options");
  const getParentRoute =
    typeof options === "object" && options !== null ? fieldOf(options, "getParentRoute") : undefined;
  return typeof getParentRoute === "function" && getParentRoute() === parent;
}
