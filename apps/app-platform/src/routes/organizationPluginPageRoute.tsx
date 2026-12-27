import { createRoute } from "@tanstack/react-router";
import { OrganizationPluginPage } from "../components/OrganizationPluginPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The pages of modules among the organization's pages, `/organization/<page>`; the host's own pages win. */
export const organizationPluginPageRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "organization/$page",
  component: OrganizationPluginPage,
});
