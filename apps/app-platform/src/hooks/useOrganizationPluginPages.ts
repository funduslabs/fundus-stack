import { platformOrganizationPages, usePlugin } from "@fundusstack/module-sdk";
import { HOST_NAVIGATION } from "../constants/HOST_NAVIGATION.ts";
import { ORGANIZATION_PATH } from "../constants/ORGANIZATION_PATH.ts";
import type { IOrganizationPluginPage } from "../interfaces/IOrganizationPluginPage.ts";

/**
 * The enabled pages of modules among the organization's pages, in the order
 * of their plugins: one for each path, never one at the path of a page of the host.
 *
 * @returns The pages.
 */
export function useOrganizationPluginPages(): readonly IOrganizationPluginPage[] {
  const plugins = usePlugin(platformOrganizationPages);
  const taken = new Set<string>(HOST_NAVIGATION.map(({ path }) => path));
  return plugins.flatMap(({ key, meta, Component }) => {
    const path = `${ORGANIZATION_PATH}${meta.path}`;
    if (taken.has(path)) return [];
    taken.add(path);
    return [{ key, label: meta.label, icon: meta.icon, path, count: meta.count, Component }];
  });
}
