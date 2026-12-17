import { platformRoutes, usePlugin } from "@fundusstack/module-sdk";
import type { IHostModule } from "../interfaces/IHostModule.ts";
import { useHost } from "./useHost.ts";

/**
 * The modules the user can open, in the order of the list: ready, enabled
 * and with an enabled plugin of `platform.routes`. A module that is not
 * enabled for the user, or still loading, is not among them.
 *
 * @returns The modules.
 */
export function useOpenModules(): IHostModule[] {
  const { modules } = useHost();
  const routes = usePlugin(platformRoutes);
  return modules
    .filter(
      (state) =>
        state.status === "ready" && routes.some((plugin) => plugin.module.slug === state.module.slug),
    )
    .map((state) => state.module);
}
