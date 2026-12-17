import { createRoute } from "@tanstack/react-router";
import { OrganizationSettingsPage } from "../modules/tenancy/components/OrganizationSettingsPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The organization's settings, `/organization/settings`. */
export const organizationSettingsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "organization/settings",
  component: OrganizationSettingsPage,
});
