import { useLocation } from "@tanstack/react-router";
import type { HostProduct } from "../bootstrap/interfaces.ts";
import { useHost } from "../host/HostContext.tsx";

/** The product whose `/<slug>` the current path is below, if any. */
export function useCurrentProduct(): HostProduct | undefined {
  const { loaded, unavailable } = useHost();
  const pathname = useLocation({ select: (location) => location.pathname });
  const slug = pathname.split("/")[1];
  return [...loaded, ...unavailable].map((entry) => entry.product).find((product) => product.slug === slug);
}

/** The product whose `/<slug>` the current path is below, if the host could not load it. */
export function useUnavailableProduct(): HostProduct | undefined {
  const { unavailable } = useHost();
  const current = useCurrentProduct();
  return unavailable.some((entry) => entry.product.slug === current?.slug) ? current : undefined;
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
