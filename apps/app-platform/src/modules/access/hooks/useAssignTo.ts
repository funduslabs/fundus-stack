import { toast } from "@fundusstack/ui";
import type { UseMutationResult } from "@tanstack/react-query";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useHost } from "../../../hooks/useHost.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import type { IPrincipalReference } from "../../../interfaces/IPrincipalReference.ts";
import type { IAccessKind } from "../interfaces/IAccessKind.ts";
import type { IAccessTarget } from "../interfaces/IAccessTarget.ts";
import type { IAssignToInput } from "../interfaces/IAssignToInput.ts";
import { assignTo } from "../services/assignTo.ts";

/**
 * Gives a role or permission to the principals chosen and closes the
 * dialog; the toast says how many held it already.
 *
 * @param kind Whether a role or a permission is given.
 * @param target The role or permission.
 * @param onOpenChange Closes the dialog.
 * @returns The mutation; its result is the principals given it.
 */
export function useAssignTo(
  kind: IAccessKind,
  target: IAccessTarget,
  onOpenChange: (open: boolean) => void,
): UseMutationResult<readonly IPrincipalReference[], Error, IAssignToInput> {
  const { i18n } = useHost();
  return useOrganizationWrite({
    changes: CHANGES.access,
    write: (fetch, input: IAssignToInput) => assignTo(fetch, { ...input, kind, targetId: target.id }),
    done: (given, { principals }) => {
      const held = principals.length - given.length;
      toast(i18n.t("orgAccess.assignees.assigned", { name: target.name, count: given.length }), {
        ...(held > 0 ? { description: i18n.t("orgAccess.assignees.alreadyHeld", { count: held }) } : {}),
        variant: "success",
      });
      onOpenChange(false);
    },
  });
}
