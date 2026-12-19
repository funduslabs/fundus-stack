import type { QueryClient } from "@tanstack/react-query";
import type { createRootRouteWithContext } from "@tanstack/react-router";
import type { Platform } from "./Platform.ts";

/**
 * The router context every route of a module sees in `loader` and
 * `beforeLoad`: the platform object of its own product and
 * the host's query client.
 */
export interface ModuleRouterContext {
  /** The platform object of the module the route belongs to. */
  readonly platform: Platform;
  /** The host's query client, shared by every module of the page. */
  readonly queryClient: QueryClient;
}

/**
 * The route the host creates for `/<slug>`: the parent of every route a
 * module defines. Its context is {@link ModuleRouterContext}.
 */
export type ModuleParentRoute = ReturnType<
  ReturnType<typeof createRootRouteWithContext<ModuleRouterContext>>
>;
