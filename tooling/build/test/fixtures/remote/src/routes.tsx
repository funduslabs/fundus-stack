import { defineRoutes } from "@funduslabs/module-sdk";
import { createRoute, lazyRouteComponent } from "@tanstack/react-router";
import en from "./locales/en.json";

/**
 * The `./routes` entry of a sample product: one lazy page at `/sample`, the
 * English resources inline and the German ones loaded lazily.
 */
export default defineRoutes(
  (parentRoute) => [
    createRoute({
      getParentRoute: () => parentRoute,
      path: "/",
      component: lazyRouteComponent(() => import("./Page.tsx")),
      // JSX in the entry: the runtime checks the host's React when ./routes loads.
      pendingComponent: () => <span aria-busy="true" />,
    }),
  ],
  { translations: { en, de: () => import("./locales/de.json") } },
);
