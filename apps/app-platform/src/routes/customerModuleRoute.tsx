import { createRoute } from "@tanstack/react-router";
import { CustomerModulePage } from "../modules/registry/components/CustomerModulePage.tsx";
import { MODULES_PATH } from "../modules/registry/constants/MODULES_PATH.ts";
import { shellRoute } from "./shellRoute.tsx";

/** One customer module, `/organization/modules-and-services/modules/$customerModuleId`. */
export const customerModuleRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: `${MODULES_PATH}/$customerModuleId`,
  component: CustomerModulePage,
});
