import { defineRoutes } from "@funduslabs/module-sdk";
import { createRoute, lazyRouteComponent } from "@tanstack/react-router";
import en from "./locales/en.json" with { type: "json" };

/**
 * The `./routes` of the sample product `notes`: its start page and its
 * notebooks, loaded lazily, with English inline and German loaded lazily.
 */
export default defineRoutes(
  (parentRoute) => [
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
  ],
  { translations: { en, de: () => import("./locales/de.json", { with: { type: "json" } }) } },
);
