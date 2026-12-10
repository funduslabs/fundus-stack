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

/** The area of the organization's pages: users, teams, roles, settings and so on. */
export const ORGANIZATION_PATH = "/organization";

/** Whether `path` is the current page or, unless it is `/`, one of its ancestors. */
export function isActivePath(pathname: string, path: string): boolean {
  if (path === "/") return pathname === "/";
  return pathname === path || pathname.startsWith(`${path}/`);
}
