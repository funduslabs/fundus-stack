import { createRoute } from "@tanstack/react-router";
import { ServiceAccountsPage } from "../modules/directory/components/ServiceAccountsPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The organization's service accounts, `/organization/service-accounts`. */
export const serviceAccountsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "organization/service-accounts",
  component: ServiceAccountsPage,
});
