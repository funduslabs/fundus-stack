import { createRoute } from "@tanstack/react-router";
import { ServiceAccountPage } from "../modules/directory/components/ServiceAccountPage.tsx";
import { ServiceAccountAccessSection } from "../organization/access/ServiceAccountAccessSection.tsx";
import { shellRoute } from "./shellRoute.tsx";

/**
 * One service account with its credentials and access,
 * `/organization/service-accounts/$serviceAccountId`.
 */
export const serviceAccountRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: "organization/service-accounts/$serviceAccountId",
  component: () => (
    <ServiceAccountPage
      getAccessSection={(serviceAccount) => <ServiceAccountAccessSection serviceAccount={serviceAccount} />}
    />
  ),
});
