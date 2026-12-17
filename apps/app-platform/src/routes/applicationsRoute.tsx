import { createRoute } from "@tanstack/react-router";
import { ApplicationsPage } from "../modules/registry/components/ApplicationsPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The organization's applications, `/organization/applications`. */
export const applicationsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "organization/applications",
  component: ApplicationsPage,
});
