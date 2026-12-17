import type { Application } from "@fundusstack/platform-sdk";
import { toast } from "@fundusstack/ui";
import { useRef, useState } from "react";
import { useHost } from "../../../hooks/useHost.ts";
import type { IConfirmation } from "../../../interfaces/IConfirmation.ts";
import { errorTextOf } from "../../../services/errorTextOf.ts";
import { readVersioned } from "../../../services/readVersioned.ts";
import { applicationConfirmationOf } from "../services/applicationConfirmationOf.ts";
import { applicationPathOf } from "../services/applicationPathOf.ts";
import type { IApplicationAttributes } from "../interfaces/IApplicationAttributes.ts";
import type { IApplicationConfirmation } from "../interfaces/IApplicationConfirmation.ts";
import { useRefreshApplications } from "./useRefreshApplications.ts";
import { useRegistryText } from "./useRegistryText.ts";
import { useSetApplicationStatus } from "./useSetApplicationStatus.ts";

/**
 * Reads an application again with its `ETag` before it asks, so the
 * question describes the state the change is sent against, and asks only
 * about the application clicked last. A status that changed meanwhile is
 * not asked about; the list is read again instead.
 *
 * @returns The question, and what asks and closes it.
 */
export function useApplicationConfirmation(): IApplicationConfirmation {
  const t = useRegistryText();
  const { i18n, fetch } = useHost();
  const refresh = useRefreshApplications();
  const setStatus = useSetApplicationStatus(refresh);
  const [confirmation, setConfirmation] = useState<IConfirmation>();
  const latestAction = useRef(0);
  const ask = async (shown: Application): Promise<void> => {
    latestAction.current += 1;
    const ticket = latestAction.current;
    const read = await readVersioned<IApplicationAttributes>(fetch, applicationPathOf(shown.id));
    // Only the latest click may ask: an earlier read that answers late is dropped.
    if (ticket !== latestAction.current) return;
    if (!read.isOk) {
      toast(errorTextOf(read.error, i18n), { variant: "error" });
      return refresh();
    }
    const current = read.value;
    if (current.attributes.status !== shown.status) {
      toast(i18n.t("admin.errors.conflict"), { variant: "error" });
      return refresh();
    }
    const application = { id: shown.id, ...current.attributes };
    const run = (): Promise<void> => setStatus({ id: shown.id, current });
    setConfirmation(applicationConfirmationOf({ t, application, run }));
  };
  return { confirmation, ask, close: () => setConfirmation(undefined) };
}
