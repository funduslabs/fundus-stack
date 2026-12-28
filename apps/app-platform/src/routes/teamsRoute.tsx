import { createRoute } from "@tanstack/react-router";
import { TeamAccessSection } from "../modules/access/components/TeamAccessSection.tsx";
import { TeamsPage } from "../modules/directory/components/TeamsPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The organization's teams as a tree, `/organization/teams`. */
export const teamsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "/organization/teams",
  component: () => <TeamsPage getAccessSection={(team) => <TeamAccessSection team={team} />} />,
});
