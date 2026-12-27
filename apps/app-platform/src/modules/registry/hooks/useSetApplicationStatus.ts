import { attempt } from "@fundusstack/platform-sdk/core";
import { toast } from "@fundusstack/module-sdk/components";
import { useMutation } from "@tanstack/react-query";
import { useHost } from "../../../hooks/useHost.ts";
import { errorTextOf } from "../../../services/errorTextOf.ts";
import { APPLICATION_ACTION_TEXTS } from "../constants/APPLICATION_ACTION_TEXTS.ts";
import type { ISetApplicationStatusArgs } from "../interfaces/ISetApplicationStatusArgs.ts";
import type { IVersionedApplication } from "../interfaces/IVersionedApplication.ts";
import { applicationActionOf } from "../services/applicationActionOf.ts";
import { setApplicationStatus } from "../services/setApplicationStatus.ts";
import { useRegistryText } from "./useRegistryText.ts";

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
  const t = useRegistryText();
  const { i18n, fetch } = useHost();
  const { mutateAsync } = useMutation({
    mutationFn: async (args: ISetApplicationStatusArgs) => {
      const result = await setApplicationStatus(fetch, args);
      if (!result.isOk) throw result.error;
    },
  });
  return async ({ id, current }) => {
    const name = current.attributes.clientName ?? id;
    const action = applicationActionOf(current.attributes.status);
    const status = action === "block" ? "blocked" : "active";
    const result = await attempt(() => mutateAsync({ id, current, status }));
    if (result.isOk) toast(t(APPLICATION_ACTION_TEXTS[action].done, { name }), { variant: "success" });
    else toast(errorTextOf(result.error, i18n), { variant: "error" });
    await onSettled();
  };
}
