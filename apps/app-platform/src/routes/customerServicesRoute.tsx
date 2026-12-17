import { createRoute } from "@tanstack/react-router";
import { CustomerServicesPage } from "../modules/registry/components/CustomerServicesPage.tsx";
import { CUSTOMER_SERVICES_PATH } from "../modules/registry/constants/CUSTOMER_SERVICES_PATH.ts";
import { shellRoute } from "./shellRoute.tsx";

/** The organization's customer services, `/organization/customer-services`. */
export const customerServicesRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: CUSTOMER_SERVICES_PATH,
  component: CustomerServicesPage,
});
