import type { IAssignee } from "@fundusstack/platform-sdk";
import { CHANGES } from "../../../constants/CHANGES.ts";
import { useOrganizationWrite } from "../../../hooks/useOrganizationWrite.ts";
import { useWriteErrorToast } from "../../../hooks/useWriteErrorToast.ts";
import { unassignAccess } from "../services/unassignAccess.ts";
import type { IAccessKind } from "../interfaces/IAccessKind.ts";
import type { IAccessTarget } from "../interfaces/IAccessTarget.ts";
import type { IRemoval } from "../interfaces/IRemoval.ts";
import { useAccessText } from "./useAccessText.ts";

/**
 * Takes a role or permission back from one of its assignees.
 *
 * @param kind Whether the target is a role or a permission.
 * @param target The role or permission.
 * @param names The names of the assignees by id, for the toast.
 * @returns The removal of an assignee.
 */
export function useRemoveAssignee(
  kind: IAccessKind,
  target: IAccessTarget,
  names: ReadonlyMap<string, string>,
): IRemoval<IAssignee> {
  const t = useAccessText();
  const onError = useWriteErrorToast();
  const write = useOrganizationWrite({
    changes: CHANGES.access,
    write: unassignAccess,
    success: ({ subject }) =>
      t("grantsRemovedFrom", {
        name: target.name,
        subject: names.get(subject.id) ?? subject.id,
      }),
  });
  return {
    isRemoving: write.isPending,
    remove: ({ type, id }) => write.mutate({ subject: { type, id }, kind, ids: [target.id] }, { onError }),
  };
}
