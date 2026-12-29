import { toast } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { describeWriteError } from "../../../services/describeWriteError.ts";
import type { ITeamAdditionRefusal } from "../interfaces/ITeamAdditionRefusal.ts";
import { useDirectoryText } from "./useDirectoryText.ts";

/**
 * Says in a toast each what a new team did not get, and why.
 *
 * @returns What shows the toasts.
 */
export function useTeamRefusalToasts(): (refusals: readonly ITeamAdditionRefusal[]) => void {
  const { i18n } = useHost();
  const t = useDirectoryText();
  return (refusals) => {
    for (const { kind, error } of refusals) {
      toast(t.fixed(kind === "members" ? "teamsMembersRefused" : "teamsRolesRefused"), {
        variant: "error",
        description: describeWriteError(i18n, error),
      });
    }
  };
}
