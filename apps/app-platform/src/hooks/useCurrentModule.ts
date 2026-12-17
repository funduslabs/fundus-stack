import { platformNavigationItems, platformRoutes, usePlugin } from "@fundusstack/module-sdk";
import { useLocation } from "@tanstack/react-router";
import type { HostModule } from "../interfaces/hostState.ts";
import { useHost } from "../providers/HostProvider.tsx";

/** A text in English, German and possibly further languages. */
type LocalizedText = Readonly<Record<string, string>> & { readonly en: string; readonly de: string };

/** An entry of a module in the navigation, from its plugin of `platform.navigation.items`. */
export interface ModuleNavigationEntry {
  readonly key: string;
  readonly label: LocalizedText;
  readonly icon: string;
  /** Absolute: `/<slug>` and the plugin's path. */
  readonly path: string;
}

/**
 * The modules the user can open, in the order of the list: ready, enabled
 * and with an enabled plugin of `platform.routes`. A module that is not
 * enabled for the user, or still loading, is not among them.
 */
export function useOpenModules(): HostModule[] {
  const { modules } = useHost();
  const routes = usePlugin(platformRoutes);
  return modules
    .filter(
      (state) =>
        state.status === "ready" && routes.some((plugin) => plugin.module.slug === state.module.slug),
    )
    .map((state) => state.module);
}

/** The enabled navigation entries of a module, in the order of their plugins. */
export function useModuleNavigation(): (slug: string) => ModuleNavigationEntry[] {
  const items = usePlugin(platformNavigationItems);
  return (slug) =>
    items
      .filter((item) => item.module.slug === slug)
      .map(({ key, meta }) => ({ key, label: meta.label, icon: meta.icon, path: `/${slug}${meta.path}` }));
}

/** The module whose `/<slug>` the current path is below, if the user can open it or it failed. */
export function useCurrentModule(): HostModule | undefined {
  const { modules } = useHost();
  const open = useOpenModules();
  const pathname = useLocation({ select: (location) => location.pathname });
  const slug = pathname.split("/")[1];
  return (
    open.find((module) => module.slug === slug) ??
    modules.find((state) => state.module.slug === slug && isFailed(state.status))?.module
  );
}

/** The module whose `/<slug>` the current path is below, if the host could not load it. */
export function useUnavailableModule(): HostModule | undefined {
  const { modules } = useHost();
  const current = useCurrentModule();
  return modules.some((state) => state.module.slug === current?.slug && isFailed(state.status))
    ? current
    : undefined;
}

/** Whether the host gave up on a module: it is unavailable or defective. */
function isFailed(status: string): boolean {
  return status === "unavailable" || status === "defective";
}

/** The area of the organization's pages: users, teams, roles, settings and so on. */
export const ORGANIZATION_PATH = "/organization";

/** Whether `path` is the current page or, unless it is `/`, one of its ancestors. */
export function isActivePath(pathname: string, path: string): boolean {
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}

/**
 * Of the paths of a navigation, the one of the current page: the longest
 * that is the page or one of its ancestors, so `/notes/shared` marks
 * "Shared" and not also "Notebooks" at `/notes`.
 */
export function currentPathOf(pathname: string, paths: readonly string[]): string | undefined {
  return paths
    .filter((path) => isActivePath(pathname, path))
    .reduce<string | undefined>(
      (longest, path) => (path.length > (longest?.length ?? -1) ? path : longest),
      undefined,
    );
}
