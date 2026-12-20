import type { IHostLocalModule } from "../interfaces/IHostLocalModule.ts";
import type { IHostModule } from "../interfaces/IHostModule.ts";
import { isLocalModuleUrl } from "./isLocalModuleUrl.ts";

/**
 * The modules the page loads: the tenant's list, where every switched-on
 * local module of the user takes the place of the registered module with
 * its slug, or comes last when its slug is new. A local module whose
 * address is not a local one is left out, whatever the platform stored.
 *
 * @param modules The modules of the tenant, in their order.
 * @param localModules The user's local modules.
 * @returns The modules to load, in their order.
 */
export function withLocalModules(
  modules: readonly IHostModule[],
  localModules: readonly IHostLocalModule[],
): IHostModule[] {
  const active = activeLocalModules(localModules);
  const bySlug = new Map(active.map((local) => [local.slug, local]));
  const replaced = modules.map((module) => {
    const local = bySlug.get(module.slug);
    return local === undefined ? module : { ...module, localUrl: local.url };
  });
  const added = active
    .filter((local) => !modules.some((module) => module.slug === local.slug))
    .map((local, index) => ({
      slug: local.slug,
      name: local.slug,
      position: modules.length + index,
      localUrl: local.url,
    }));
  return [...replaced, ...added];
}

/**
 * The local modules the page loads: switched on and with a local address.
 *
 * @param localModules The user's local modules.
 * @returns Those the host loads.
 */
export function activeLocalModules(localModules: readonly IHostLocalModule[]): IHostLocalModule[] {
  return localModules.filter((local) => local.isEnabled && isLocalModuleUrl(local.url));
}
