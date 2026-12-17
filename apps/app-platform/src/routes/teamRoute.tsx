import { createRoute } from "@tanstack/react-router";
import { TeamPage } from "../organization/teams/TeamPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** One team with its members and access, `/organization/teams/$teamId`. */
export const teamRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/organization/teams/$teamId",
  component: TeamPage,
});
