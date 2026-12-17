import { type AnyRoute, createRoute } from "@tanstack/react-router";
import type { JSX } from "react";
import type { IHostModule } from "../interfaces/IHostModule.ts";
import type { IHostModuleStatus } from "../interfaces/IHostModuleStatus.ts";
import { ModuleStatusPage } from "../components/ModuleStatusPage.tsx";
import { NotFoundPage } from "../components/NotFoundPage.tsx";
import { moduleAnyAddressRoute } from "./moduleAnyAddressRoute.tsx";
import { shellRoute } from "./shellRoute.tsx";

/**
 * The `/<slug>` route of a module without pages to show, with the child `$`
 * for any address below it: a page that says so while the module loads or
 * when it is unavailable or defective, "not found" while a ready module has
 * no pages for the user.
 *
 * @param module The module.
 * @param status How far the host got with it.
 * @returns The route.
 */
export const moduleStatusRoute = (module: IHostModule, status: IHostModuleStatus): AnyRoute => {
  const component =
    status === "ready"
      ? NotFoundPage
      : function ModuleStatus(): JSX.Element {
          return <ModuleStatusPage module={module} status={status} />;
        };
  const route = createRoute({ getParentRoute: () => shellRoute, path: module.slug, component });
  return route.addChildren([moduleAnyAddressRoute(route, component)]);
};
