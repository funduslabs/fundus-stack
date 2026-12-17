import { toast } from "@fundusstack/ui";
import type { UseMutationResult } from "@tanstack/react-query";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import type { AccessInput } from "../services/organizationWrites.ts";
import type { IAccessKind } from "../interfaces/IAccessKind.ts";
import { assignMissingAccess } from "../services/assignMissingAccess.ts";

/**
 * Gives a subject roles or permissions it does not hold yet and closes the dialog.
 *
 * @param kind Whether roles or permissions are given, for the toast.
 * @param onOpenChange Closes the dialog.
 * @returns The mutation; its result is how many were given.
 */
export function useAssignAccess(
  kind: IAccessKind,
  onOpenChange: (open: boolean) => void,
): UseMutationResult<number, Error, AccessInput> {
  const { i18n } = useHost();
  return useOrganizationWrite({
    changes: CHANGES.access,
    write: assignMissingAccess,
    done: (count) => {
      toast(i18n.t(`orgAccess.grants.assign.${kind}Done`, { count }), { variant: "success" });
      onOpenChange(false);
    },
  });
}
