import type { IHostModule } from "../interfaces/IHostModule.ts";
import { isFailedStatus } from "../services/isFailedStatus.ts";
import { useCurrentModule } from "./useCurrentModule.ts";
import { useHost } from "./useHost.ts";

/**
 * The module whose `/<slug>` the current path is below, if the host could not load it.
 *
 * @returns The module, or `undefined`.
 */
export function useUnavailableModule(): IHostModule | undefined {
  const { modules } = useHost();
  const current = useCurrentModule();
  return modules.some((state) => state.module.slug === current?.slug && isFailedStatus(state.status))
    ? current
    : undefined;
}
