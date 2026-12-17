import { toast } from "@fundusstack/ui";
import { useHost } from "../../../hooks/useHost.ts";
import { errorTextOf } from "../../../services/errorTextOf.ts";
import { applicationActionOf } from "../services/applicationActionOf.ts";
import type { IVersionedApplication } from "../interfaces/IVersionedApplication.ts";
import { setApplicationStatus } from "../services/setApplicationStatus.ts";

/**
 * Blocks or unblocks an application as the question showed it, says how
 * it went in a toast and reads the applications again.
 *
 * @param onSettled Reads the applications again.
 * @returns The function that runs the change.
 */
export function useSetApplicationStatus(
  onSettled: () => Promise<void>,
): (application: IVersionedApplication) => Promise<void> {
  const { i18n, fetch } = useHost();
  return async ({ id, current }) => {
    const name = current.attributes.clientName ?? id;
    const action = applicationActionOf(current.attributes.status);
    const status = action === "block" ? "blocked" : "active";
    try {
      await setApplicationStatus(fetch, { id, current, status });
      toast(i18n.t(`applications.${action}Done`, { name }), { variant: "success" });
    } catch (error) {
      toast(errorTextOf(error, i18n), { variant: "error" });
    }
    await onSettled();
  };
}
