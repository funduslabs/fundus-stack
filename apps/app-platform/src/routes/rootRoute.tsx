import { createRootRouteWithContext, Outlet } from "@tanstack/react-router";
import type { IHostRouterContext } from "../interfaces/IHostRouterContext.ts";

/**
 * The root of the host's route tree; its only child is the layout
 * (`shellRoute`). The same route object serves every router of the page, and
 * `assembleRouteTree` sets the children of the layout before a router reads
 * the tree.
 */
export const rootRoute = createRootRouteWithContext<IHostRouterContext>()({ component: Outlet });
