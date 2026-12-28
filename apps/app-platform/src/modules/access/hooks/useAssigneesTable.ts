import type { IAssignee } from "@fundusstack/platform-sdk";
import { usePrincipalNames } from "../../../hooks/usePrincipalNames.ts";
import type { IAssigneesTable } from "../interfaces/IAssigneesTable.ts";
import type { IUseAssigneesTableArgs } from "../interfaces/IUseAssigneesTableArgs.ts";
import { useAssigneeColumns } from "./useAssigneeColumns.tsx";
import { useRemoveAction } from "./useRemoveAction.tsx";
import { useRemoveAssignee } from "./useRemoveAssignee.ts";

/**
 * The assignees table: its columns, the names of its rows and, for whoever
 * may, the menu that takes the role or permission back.
 *
 * @param args The kind, the target, the assignees and whether the user may remove.
 * @returns The part of the table's props that depends on them.
 */
export function useAssigneesTable({
  kind,
  target,
  assignees,
  canManage,
}: IUseAssigneesTableArgs): IAssigneesTable {
  const names = usePrincipalNames(assignees);
  const getRowLabel = (assignee: IAssignee): string => names.get(assignee.id) ?? assignee.id;
  const columns = useAssigneeColumns(getRowLabel);
  const removal = useRemoveAssignee(kind, target, names);
  const getRowActions = useRemoveAction(canManage ? removal : undefined);
  return { rows: assignees, columns, getRowLabel, getRowActions };
}
