import { createRoute } from "@tanstack/react-router";
import { ServiceAccountsPage } from "../pages/serviceAccounts/ServiceAccountsPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The organization's service accounts, `/organization/service-accounts`. */
export const serviceAccountsRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "organization/service-accounts",
  component: ServiceAccountsPage,
});
