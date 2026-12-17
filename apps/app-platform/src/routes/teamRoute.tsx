import { createRoute } from "@tanstack/react-router";
import { TeamPage } from "../modules/directory/components/TeamPage.tsx";
import { TeamAccessSection } from "../modules/access/components/TeamAccessSection.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** One team with its members and access, `/organization/teams/$teamId`. */
export const teamRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/organization/teams/$teamId",
  component: () => <TeamPage getAccessSection={(team) => <TeamAccessSection team={team} />} />,
});
