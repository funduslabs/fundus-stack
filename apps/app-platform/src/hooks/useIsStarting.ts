import { useEffect, useState } from "react";
import type { IHostModuleState } from "../interfaces/IHostModuleState.ts";

/** The longest the loading screen waits for the modules of the tenant, so the layout does not jump. */
const STARTUP_WAIT_MS = 3000;

/**
 * Whether the console still shows its full-page loading screen: until
 * every module has loaded or failed, for at most 3 s. A page of a module
 * opened directly waits only for that module, as long as it takes to
 * arrive or to count as unavailable; the other modules join later.
 * @param openedAt The path the page was opened at.
 * @param modules The modules of the tenant and how far the host got with each.
 * @returns Whether to keep showing the loading screen.
 */
export function useIsStarting(openedAt: string, modules: readonly IHostModuleState[]): boolean {
  const slug = openedAt.split("/")[1];
  const own = modules.find((state) => state.module.slug === slug);
  const [isWaitOver, setIsWaitOver] = useState(false);
  const isOwnPage = own !== undefined;
  useEffect(() => {
    if (isOwnPage) return undefined;
    const timer = setTimeout(() => setIsWaitOver(true), STARTUP_WAIT_MS);
    return () => clearTimeout(timer);
  }, [isOwnPage]);
  if (own !== undefined) return own.status === "loading";
  return !isWaitOver && modules.some((state) => state.status === "loading");
}
