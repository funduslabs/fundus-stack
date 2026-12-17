import { platformRoutes, usePlugin } from "@fundusstack/module-sdk";
import { PlatformProvider } from "@fundusstack/module-sdk/host";
import { Outlet } from "@tanstack/react-router";
import { type JSX, useMemo } from "react";
import { useHost } from "../hooks/useHost.ts";
import type { IModuleGateProps } from "../interfaces/IModuleGateProps.ts";
import { NotFoundPage } from "../pages/NotFoundPage.tsx";

/**
 * The pages of a module, only while the module has an enabled plugin of
 * `platform.routes` for the user, else "not found": other permissions hide
 * its pages without removing them from the route tree. Its pages get a copy
 * of the module's platform object after every change of the permissions, so
 * every `usePlatform()` renders again without losing its state;
 * `permissions.has` answers from the current permissions.
 *
 * @param props See {@link IModuleGateProps}.
 * @returns The module's pages, or the page not found.
 */
export function ModuleGate({ slug, platform }: IModuleGateProps): JSX.Element {
  const { permissions } = useHost().session;
  const isEnabled = usePlugin(platformRoutes).some((plugin) => plugin.module.slug === slug);
  // A new object for the same module whenever the permissions changed.
  const current = useMemo(() => {
    const granted = new Set(permissions);
    return { ...platform, permissions: { has: (permission: string) => granted.has(permission) } };
  }, [permissions, platform]);
  if (!isEnabled) return <NotFoundPage />;
  return (
    <PlatformProvider platform={current}>
      <Outlet />
    </PlatformProvider>
  );
}
