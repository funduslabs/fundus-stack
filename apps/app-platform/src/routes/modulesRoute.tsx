import { createRoute } from "@tanstack/react-router";
import { ModulesPage } from "../modules/registry/components/ModulesPage.tsx";
import { MODULES_PATH } from "../modules/registry/constants/MODULES_PATH.ts";
import { shellRoute } from "./shellRoute.tsx";

/** The organization's modules, `/organization/modules`. */
export const modulesRoute = createRoute({
  getParentRoute: () => shellRoute,
  path: MODULES_PATH,
  component: ModulesPage,
});
