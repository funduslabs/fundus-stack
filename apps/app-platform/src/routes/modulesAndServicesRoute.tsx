import { createRoute } from "@tanstack/react-router";
import { MODULES_AND_SERVICES_PATH } from "../constants/MODULES_AND_SERVICES_PATH.ts";
import { ModulesAndServicesPage } from "../modules/registry/components/ModulesAndServicesPage.tsx";
import { shellRoute } from "./shellRoute.tsx";

/** The organization's modules and customer services, `/organization/modules-and-services`. */
export const modulesAndServicesRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: MODULES_AND_SERVICES_PATH,
  component: ModulesAndServicesPage,
});
