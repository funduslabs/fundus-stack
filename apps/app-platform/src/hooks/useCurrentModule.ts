import { useLocation } from "@tanstack/react-router";
import type { IHostModule } from "../interfaces/IHostModule.ts";
import { isFailedStatus } from "../services/isFailedStatus.ts";
import { useHost } from "./useHost.ts";
import { useOpenModules } from "./useOpenModules.ts";

/**
 * The module whose `/<slug>` the current path is below, if the user can open it or it failed.
 *
 * @returns The module, or `undefined`.
 */
export function useCurrentModule(): IHostModule | undefined {
  const { modules } = useHost();
  const open = useOpenModules();
  const pathname = useLocation({ select: (location) => location.pathname });
  const slug = pathname.split("/")[1];
  return (
    open.find((module) => module.slug === slug) ??
    modules.find((state) => state.module.slug === slug && isFailedStatus(state.status))?.module
  );
}
