import type { ICreateModuleRoutes } from "@fundusstack/module-sdk";
import { createRoute, lazyRouteComponent } from "@tanstack/react-router";

/**
 * The pages of the sample module `notes`, the value of its plugin of
 * `platform.routes`: its start page and its notebooks, loaded lazily. The
 * pages bring their own texts (`useLanguage`).
 */
export const routes: ICreateModuleRoutes = (parentRoute) => [
  createRoute({
    getParentRoute: () => parentRoute,
    path: "/",
    component: lazyRouteComponent(() => import("./NotebooksPage.ts"), "NotebooksPage"),
  }),
  createRoute({
    getParentRoute: () => parentRoute,
    path: "notebooks",
    component: lazyRouteComponent(() => import("./NotebooksPage.ts"), "NotebooksPage"),
  }),
];
