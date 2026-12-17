import { type AnyRoute, createRoute } from "@tanstack/react-router";
import { CUSTOMER_SERVICES_PATH } from "../modules/registry/constants/CUSTOMER_SERVICES_PATH.ts";
import { CustomerServicesPage } from "../modules/registry/components/CustomerServicesPage.tsx";

/**
 * The route of the organization's customer services,
 * `/organization/customer-services`, below the host's layout.
 *
 * @param parentRoute The layout route of the console.
 * @returns The route.
 */
export const customerServicesRoute = (parentRoute: AnyRoute): AnyRoute =>
  createRoute({
    getParentRoute: () => parentRoute,
    path: CUSTOMER_SERVICES_PATH,
    component: CustomerServicesPage,
  });
