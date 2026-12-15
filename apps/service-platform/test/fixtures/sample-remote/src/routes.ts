import { defineRoutes } from "@fundusstack/module-sdk";
import { createRoute, lazyRouteComponent } from "@tanstack/react-router";

/**
 * The `./routes` of the sample product `notes`: its start page and its
 * notebooks, loaded lazily. The pages bring their own texts (`useLanguage`).
 */
export default defineRoutes((parentRoute) => [
  createRoute({
    getParentRoute: () => parentRoute,
    path: "/",
    component: lazyRouteComponent(() => import("./NotebooksPage.ts")),
  }),
  createRoute({
    getParentRoute: () => parentRoute,
    path: "notebooks",
    component: lazyRouteComponent(() => import("./NotebooksPage.ts")),
  }),
]);
