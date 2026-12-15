import type { ICreateModuleRoutes } from "@fundusstack/module-sdk";
import { createRoute, lazyRouteComponent } from "@tanstack/react-router";

/** The pages of the sample module: one lazy page at `/sample`. */
export const moduleRoutes: ICreateModuleRoutes = (parentRoute) => [
  createRoute({
    getParentRoute: () => parentRoute,
    path: "/",
    component: lazyRouteComponent(() => import("../components/Page.tsx"), "Page"),
    // JSX in the plugin: the runtime checks the host's React when it loads.
    pendingComponent: () => <span aria-busy="true" />,
  }),
];
