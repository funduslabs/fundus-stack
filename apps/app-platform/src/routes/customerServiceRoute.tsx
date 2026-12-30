import { NEVER_RECORDED_PAGE } from "@fundusstack/module-sdk";
import { createRoute } from "@tanstack/react-router";
import { CustomerServicePage } from "../modules/registry/components/CustomerServicePage.tsx";
import { CUSTOMER_SERVICES_PATH } from "../modules/registry/constants/CUSTOMER_SERVICES_PATH.ts";
import { shellRoute } from "./shellRoute.tsx";

/** One customer service, `/organization/modules-and-services/services/$customerServiceId`. */
export const customerServiceRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: `${CUSTOMER_SERVICES_PATH}/$customerServiceId`,
  component: CustomerServicePage,
  staticData: NEVER_RECORDED_PAGE,
});
