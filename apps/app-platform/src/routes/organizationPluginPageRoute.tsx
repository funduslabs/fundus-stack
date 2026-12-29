import { NEVER_RECORDED_PAGE } from "@fundusstack/module-sdk";
import { createRoute } from "@tanstack/react-router";
import { OrganizationPluginPage } from "../components/OrganizationPluginPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/**
 * The pages of modules among the organization's pages, `/organization/<page>`; the host's own pages win. Never recorded:
 * the route does not tell whose page it is, nor whether there is one.
 */
export const organizationPluginPageRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "organization/$page",
  component: OrganizationPluginPage,
  staticData: NEVER_RECORDED_PAGE,
});
