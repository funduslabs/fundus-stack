import { type Platform, platformRoutes, usePlugin } from "@fundusstack/module-sdk";
import { createModulePagesRoute, PlatformProvider } from "@fundusstack/module-sdk/host";
import { err, type IResult, ok } from "@fundusstack/core";
import type { QueryClient } from "@tanstack/react-query";
import {
  type AnyRoute,
  createMemoryHistory,
  createRootRouteWithContext,
  createRoute,
  createRouter,
  type RouterHistory,
  Outlet,
} from "@tanstack/react-router";
import { useMemo } from "react";
import type { IHostModule } from "../interfaces/IHostModule.ts";
import type { IHostModuleStatus } from "../interfaces/IHostModuleStatus.ts";
import { useHost } from "../hooks/useHost.ts";
import { Shell } from "../components/Shell.tsx";
import { ModuleStatusPage } from "../pages/ModuleStatusPage.tsx";
import { NotFoundPage } from "../pages/NotFoundPage.tsx";
import { hostPages } from "./hostPages.tsx";

/** The context of the host's routes; module routes add `platform`. */
interface HostRouterContext {
  readonly queryClient: QueryClient;
}

/** What the router mounts for one module of the tenant. */
export interface HostModuleRoutes {
  readonly module: IHostModule;
  /** `ready` with its pages; any other status shows a page that says so at `/<slug>`. */
  readonly status: IHostModuleStatus;
  /** Only `ready`: the module's platform object. */
  readonly platform?: Platform;
  /**
   * Only `ready`: the loaded values of its plugins of `platform.routes`, of
   * every plugin that was ever enabled on this page; none means no pages.
   */
  readonly pages?: readonly unknown[];
}

/** A module whose pages the router could not mount, and why. */
export interface RefusedModule {
  readonly slug: string;
  readonly reason: string;
}

export interface CreateHostRouterInput {
  readonly queryClient: QueryClient;
  /** The modules to mount at once; `mountModules` changes them later. */
  readonly modules?: readonly HostModuleRoutes[];
  /** Browser history by default; tests pass a memory history. */
  readonly history?: RouterHistory;
}

/**
 * The router of the console: the host's own pages below the layout, and
 * each module's pages below `/<slug>` (`mountModules`). Any other path is
 * not found, the address of a module that is not enabled for the user
 * among them.
 * @returns The router and the modules whose pages it refused.
 */
export function createHostRouter(input: CreateHostRouterInput) {
  const context: HostRouterContext = { queryClient: input.queryClient };
  const { routeTree, refused } = buildRouteTree(input.modules ?? [], context);
  const router = createRouter({
    routeTree,
    context,
    defaultNotFoundComponent: NotFoundPage,
    notFoundMode: "fuzzy",
    defaultPreload: "intent",
    ...(input.history === undefined ? {} : { history: input.history }),
  });
  return { router, refused };
}

/**
 * Replaces the modules' pages of a running router, for a module that
 * arrived later or plugins that changed, and matches the current address
 * again; the host's own pages keep their state. Every route id of the old
 * tree is in the new one (`moduleRouteOf`), so a load in flight finds its
 * routes. Await the result before the next change of the router.
 * @param router A router of `createHostRouter`.
 * @param modules What to mount for each module.
 * @returns The modules whose pages the router refused, at once, and when the new tree is in place.
 */
export function mountModules(
  router: ReturnType<typeof createHostRouter>["router"],
  modules: readonly HostModuleRoutes[],
): { refused: RefusedModule[]; mounted: () => Promise<void> } {
  const { routeTree, refused } = buildRouteTree(modules, router.options.context);
  const mounted = async () => {
    router.update({ ...router.options, routeTree });
    await router.invalidate();
  };
  return { refused, mounted };
}

/**
 * The route tree with these modules. A module whose pages leave `/<slug>`
 * or break the tree (duplicate ids) is refused and shown as defective,
 * instead of taking the console down.
 */
function buildRouteTree(
  modules: readonly HostModuleRoutes[],
  context: HostRouterContext,
): { routeTree: HostRouteTree; refused: RefusedModule[] } {
  const refused: RefusedModule[] = [];
  const shown = modules.map((entry): HostModuleRoutes => {
    const built = treeOf([entry], context);
    if (built.isOk) return entry;
    refused.push({ slug: entry.module.slug, reason: built.error });
    return { module: entry.module, status: "defective" };
  });
  const tree = treeOf(shown, context);
  // Each module fits on its own, so they fit together: the slugs differ.
  return { routeTree: tree.isOk ? tree.value : createTree([]), refused };
}

/** The route tree with these modules, or why it cannot be built. */
function treeOf(
  modules: readonly HostModuleRoutes[],
  context: HostRouterContext,
): IResult<HostRouteTree, string> {
  let refusedPages: string | undefined;
  const routeTree = createTree(
    modules.map((entry) => (shellRoute: AnyRoute) => {
      const route = moduleRouteOf(shellRoute, entry);
      if (typeof route !== "string") return route;
      refusedPages = route;
      return undefined;
    }),
  );
  if (refusedPages !== undefined) return err(refusedPages);
  try {
    // Building the tree finds duplicate ids and paths before the router does.
    createRouter({ routeTree, context, history: createMemoryHistory() });
  } catch (error) {
    return err(`its pages break the route tree: ${String(error)}`);
  }
  return ok(routeTree);
}

/** The root route with the layout, the host's pages, these module routes and the page not found. */
function createTree(moduleRoutes: readonly ((shellRoute: AnyRoute) => AnyRoute | undefined)[]) {
  const rootRoute = createRootRouteWithContext<HostRouterContext>()({ component: Outlet });
  const shellRoute = createRoute({ getParentRoute: () => rootRoute, id: "shell", component: Shell });
  shellRoute.addChildren([
    ...hostPages.map((page) => page.createRoute(shellRoute)),
    ...moduleRoutes.flatMap((routeOf) => routeOf(shellRoute) ?? []),
    // Last: any other path, inside the layout.
    createRoute({ getParentRoute: () => shellRoute, path: "$", component: NotFoundPage }),
  ]);
  return rootRoute.addChildren([shellRoute]);
}

/** The root of the host's route tree. */
type HostRouteTree = ReturnType<typeof createTree>;

/**
 * The `/<slug>` route of a module, with the child `$` for any address
 * below it: its pages when it is ready, a page that says so while it
 * loads or when it is unavailable or defective, "not found" while it has no
 * pages for the user; a string when its pages are refused. Every module
 * of the list keeps both routes for the life of the page, and pages once
 * mounted stay, so a later tree never lacks a route the router's matches
 * still point at.
 */
function moduleRouteOf(shellRoute: AnyRoute, entry: HostModuleRoutes): AnyRoute | string {
  const { module, status, platform, pages = [] } = entry;
  if (status === "ready" && platform !== undefined && pages.length > 0) {
    const created = createModulePagesRoute({ parentRoute: shellRoute, platform, pages });
    if (!created.isOk) return created.error.message;
    return withAnyAddress(gated(created.value, module.slug, platform));
  }
  const component =
    status === "ready" ? NotFoundPage : () => <ModuleStatusPage module={module} status={status} />;
  const route = createRoute({ getParentRoute: () => shellRoute, path: module.slug, component });
  return route.addChildren([createRoute({ getParentRoute: () => route, path: "$", component })]);
}

/**
 * The module route rendering its pages only while the module has an
 * enabled plugin of `platform.routes` for the user, else "not found": other
 * permissions hide its pages without removing them from the tree. Its
 * pages get a copy of the module's platform object after every change of
 * the permissions, so every `usePlatform()` renders again without losing
 * its state; `permissions.has` answers from the current permissions.
 */
function gated(route: AnyRoute, slug: string, platform: Platform): AnyRoute {
  route.update({
    component: function ModuleGate() {
      const { permissions } = useHost().session;
      const enabled = usePlugin(platformRoutes).some((plugin) => plugin.module.slug === slug);
      // A new object for the same module whenever the permissions changed.
      const current = useMemo(() => {
        const granted = new Set(permissions);
        return { ...platform, permissions: { has: (permission: string) => granted.has(permission) } };
      }, [permissions]);
      if (!enabled) return <NotFoundPage />;
      return (
        <PlatformProvider platform={current}>
          <Outlet />
        </PlatformProvider>
      );
    },
  });
  return route;
}

/** The module route with a child `$` for addresses none of its pages has, unless it has one. */
function withAnyAddress(route: AnyRoute): AnyRoute {
  const children: AnyRoute[] = Array.isArray(route.children) ? route.children : [];
  if (children.some((child) => "path" in child.options && child.options.path === "$")) return route;
  return route.addChildren([
    ...children,
    createRoute({ getParentRoute: () => route, path: "$", component: NotFoundPage }),
  ]);
}
