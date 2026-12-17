import { createRoute } from "@tanstack/react-router";
import { PermissionPage } from "../organization/permissions/PermissionPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** One permission with who holds it, `/organization/permissions/$permissionId`. */
export const permissionRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/organization/permissions/$permissionId",
  component: PermissionPage,
});
