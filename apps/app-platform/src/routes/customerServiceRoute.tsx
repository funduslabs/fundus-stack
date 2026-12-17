import { type AnyRoute, createRoute } from "@tanstack/react-router";
import { CUSTOMER_SERVICES_PATH } from "../modules/registry/constants/CUSTOMER_SERVICES_PATH.ts";
import { CustomerServicePage } from "../modules/registry/components/CustomerServicePage.tsx";

/**
 * The route of one customer service,
 * `/organization/customer-services/$customerServiceId`, below the host's layout.
 *
 * @param parentRoute The layout route of the console.
 * @returns The route.
 */
export const customerServiceRoute = (parentRoute: AnyRoute): AnyRoute =>
  createRoute({
    getParentRoute: () => parentRoute,
    path: `${CUSTOMER_SERVICES_PATH}/$customerServiceId`,
    component: CustomerServicePage,
  });
