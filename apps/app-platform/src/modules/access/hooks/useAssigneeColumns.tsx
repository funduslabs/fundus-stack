import type { IAssignee } from "@fundusstack/platform-sdk";
import { Badge, type IDataTableColumn } from "@fundusstack/module-sdk/components";
import { PrincipalLink } from "../../../components/PrincipalLink.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { usePrincipalNames } from "../../../hooks/usePrincipalNames.ts";
import { AssigneeReach } from "../components/AssigneeReach.tsx";
import type { IUseAssigneeColumnsArgs } from "../interfaces/IUseAssigneeColumnsArgs.ts";
import { useRemoveAssignee } from "./useRemoveAssignee.ts";
import { useRemoveColumn } from "./useRemoveColumn.tsx";
import { useAccessText } from "./useAccessText.ts";

/**
 * The columns of the assignees table: name (teams link to their page),
 * kind, reach and, for whoever may, the remove action.
 *
 * @param args The kind, the target, the assignees and whether the user may remove.
 * @returns The columns.
 */
export function useAssigneeColumns({
  kind,
  target,
  assignees,
  canManage,
}: IUseAssigneeColumnsArgs): IDataTableColumn<IAssignee>[] {
  const { i18n } = useHost();
  const t = useAccessText();
  const names = usePrincipalNames(assignees);
  const nameOf = (assignee: IAssignee): string => names.get(assignee.id) ?? assignee.id;
  const remove = useRemoveColumn(useRemoveAssignee(kind, target, names), nameOf);
  const columns: IDataTableColumn<IAssignee>[] = [
    {
      id: "name",
      header: i18n.t("orgAccess.name"),
      cell: (assignee) => <PrincipalLink principal={assignee} name={nameOf(assignee)} />,
    },
    {
      id: "type",
      header: i18n.t("orgAccess.assignees.type"),
      cell: (assignee) => <Badge>{i18n.t(`orgAccess.picker.${assignee.type}`)}</Badge>,
    },
    {
      id: "reach",
      header: t("grantsReach"),
      cell: (assignee) => <AssigneeReach assignee={assignee} />,
    },
  ];
  return canManage ? [...columns, remove] : columns;
}
