import type { IAssignee } from "@fundusstack/platform-sdk";
import { Badge, type IDataTableColumn } from "@fundusstack/module-sdk/components";
import { PrincipalLink } from "../../../components/PrincipalLink.tsx";
import { useHost } from "../../../hooks/useHost.ts";
import { AssigneeReach } from "../components/AssigneeReach.tsx";
import { useAccessText } from "./useAccessText.ts";

/**
 * The columns of the assignees table: name (teams link to their page),
 * kind and reach.
 *
 * @param nameOf The name of an assignee.
 * @returns The columns.
 */
export function useAssigneeColumns(nameOf: (assignee: IAssignee) => string): IDataTableColumn<IAssignee>[] {
  const { i18n } = useHost();
  const t = useAccessText();
  return [
    {
      id: "name",
      header: i18n.fixed("orgAccess.name"),
      cell: (assignee) => <PrincipalLink principal={assignee} name={nameOf(assignee)} />,
    },
    {
      id: "type",
      skeleton: "badge",
      header: i18n.fixed("orgAccess.assignees.type"),
      cell: (assignee) => <Badge>{i18n.fixed(`orgAccess.picker.${assignee.type}`)}</Badge>,
    },
    {
      id: "reach",
      header: t.fixed("grantsReach"),
      cell: (assignee) => <AssigneeReach assignee={assignee} />,
    },
  ];
}
