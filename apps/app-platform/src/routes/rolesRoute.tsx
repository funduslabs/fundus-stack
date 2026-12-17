import { createRoute } from "@tanstack/react-router";
import { RolesPage } from "../organization/roles/RolesPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The organization's roles, `/organization/roles`. */
export const rolesRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/organization/roles",
  component: RolesPage,
});
