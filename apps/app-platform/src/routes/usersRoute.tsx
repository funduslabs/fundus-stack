import { createRoute } from "@tanstack/react-router";
import { UsersPage } from "../modules/directory/components/UsersPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The organization's users, `/organization/users`, with their invitations. */
export const usersRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "organization/users",
  component: UsersPage,
});
