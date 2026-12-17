import { createRoute } from "@tanstack/react-router";
import { MyApplicationsPage } from "../modules/registry/components/MyApplicationsPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The user's own applications, `/account/applications`; the user menu opens it. */
export const myApplicationsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "account/applications",
  component: MyApplicationsPage,
});
