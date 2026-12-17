import { createRoute } from "@tanstack/react-router";
import { RolePage } from "../modules/access/components/RolePage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** One role with its permissions and assignees, `/organization/roles/$roleId`. */
export const roleRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/organization/roles/$roleId",
  component: RolePage,
});
