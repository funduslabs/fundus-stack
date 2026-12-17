import { createRoute } from "@tanstack/react-router";
import { PermissionsPage } from "../modules/access/components/PermissionsPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The catalogue of permissions, `/organization/permissions`. */
export const permissionsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/organization/permissions",
  component: PermissionsPage,
});
