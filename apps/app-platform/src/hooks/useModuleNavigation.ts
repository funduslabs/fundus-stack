import { platformNavigationItems, usePlugin } from "@fundusstack/module-sdk";
import type { IModuleNavigationEntry } from "../interfaces/IModuleNavigationEntry.ts";

/**
 * The enabled navigation entries of a module, in the order of their plugins.
 *
 * @returns The function that lists the entries of a module by its slug.
 */
export function useModuleNavigation(): (slug: string) => IModuleNavigationEntry[] {
  const items = usePlugin(platformNavigationItems);
  return (slug) =>
    items
      .filter((item) => item.module.slug === slug)
      .map(({ key, meta }) => ({ key, label: meta.label, icon: meta.icon, path: `/${slug}${meta.path}` }));
}
