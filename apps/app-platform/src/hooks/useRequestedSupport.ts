import { usePlatformRuntime } from "@fundusstack/module-sdk/host";
import { useLocation, useNavigate } from "@tanstack/react-router";
import { useEffect } from "react";
import { SUPPORT_PARAMETERS } from "../constants/SUPPORT_PARAMETERS.ts";
import { requestedSupportOf } from "../services/requestedSupportOf.ts";

/**
 * Opens the help when the address asks for it, on every page of the
 * console, and removes the parameters, so going back or reloading does not
 * open it again. The help of the page before closes with it.
 */
export function useRequestedSupport(): void {
  const { support } = usePlatformRuntime();
  const pathname = useLocation({ select: (location) => location.pathname });
  const search = useLocation({ select: (location): Readonly<Record<string, unknown>> => location.search });
  const navigate = useNavigate();
  // Before the effect below: a link to another page with the parameters opens the help there.
  useEffect(() => support.close(), [pathname, support]);
  useEffect(() => {
    const request = requestedSupportOf(search);
    if (request === undefined) return;
    support.open(request);
    const names: readonly string[] = Object.values(SUPPORT_PARAMETERS);
    void navigate({
      to: ".",
      search: (current: Record<string, unknown>) =>
        Object.fromEntries(Object.entries(current).filter(([name]) => !names.includes(name))),
      replace: true,
    });
  }, [search, support, navigate]);
}
