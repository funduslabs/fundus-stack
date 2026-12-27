import { useMemo } from "react";
import { useHost } from "./useHost.ts";

/**
 * The modules of the tenant that the console could not load, for the
 * modules that help with problems.
 *
 * @returns Their slugs, in the order of the list.
 */
export function useFailedModules(): readonly string[] {
  const { modules } = useHost();
  return useMemo(
    () =>
      modules
        .filter(({ status }) => status === "unavailable" || status === "defective")
        .map(({ module }) => module.slug),
    [modules],
  );
}
