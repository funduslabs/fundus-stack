import { createRoute } from "@tanstack/react-router";
import { NotFoundPage } from "../components/NotFoundPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** Any other address inside the layout: the page not found. `assembleRouteTree` puts it
 * last among the children of the layout. */
export const notFoundRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "$",
  component: NotFoundPage,
});
