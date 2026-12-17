import { PLUGIN_FALLBACKS } from "../constants/PLUGIN_FALLBACKS.ts";
import type { IBootedHost } from "../interfaces/IBootedHost.ts";
import type { IStartModulesArgs } from "../interfaces/IStartModulesArgs.ts";
import { mountModules } from "../router/createHostRouter.tsx";
import { createAccess } from "./createAccess.ts";
import { createChangeQueue } from "./createChangeQueue.ts";
import { createModuleHost } from "./createModuleHost.ts";
import { showToast } from "./showToast.ts";
import { watchModuleRoutes } from "./watchModuleRoutes.ts";

/**
 * Starts loading every module and mounts their pages as they arrive; other
 * permissions reach the registry of plugins and the pages of the modules.
 *
 * @param args The input of the boot and what it read and created.
 * @returns The access and the modules of the page.
 */
export function startModules(args: IStartModulesArgs): Pick<IBootedHost, "access" | "modules"> {
  const { input, router } = args;
  const change = createChangeQueue();
  const access = createAccess(args.session, (session) => {
    const { principal, tenant, permissions } = session;
    modules.registry.setContext({ principal, tenant, permissions });
    // Loaders and pages of the modules read the permissions again.
    change(() => router.invalidate());
  });
  const modules = createModuleHost({
    session: access.session(),
    modules: args.moduleList,
    federation: input.federation,
    permissions: { has: access.has },
    toast: showToast,
    bus: args.runtime.bus,
    fallbacks: PLUGIN_FALLBACKS,
    ...(input.moduleTimeoutMs === undefined ? {} : { timeoutMs: input.moduleTimeoutMs }),
  });
  watchModuleRoutes(modules, (routes) => {
    const { refused, mounted } = mountModules(router, routes);
    change(mounted);
    for (const { slug, reason } of refused) modules.refuse(slug, reason);
  });
  return { access, modules };
}
