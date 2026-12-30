import type { ITeamMember } from "@fundusstack/platform-sdk";
import { Badge, type IDataTableColumn } from "@fundusstack/module-sdk/components";
import { useHost } from "../../../hooks/useHost.ts";
import { MemberLink } from "../components/MemberLink.tsx";

/**
 * The columns of a team's members: name and kind.
 *
 * @param nameOf The name of a member.
 * @returns The columns.
 */
export function useTeamMemberColumns(
  nameOf: (member: ITeamMember) => string,
): IDataTableColumn<ITeamMember>[] {
  const { i18n } = useHost();
  return [
    {
      id: "name",
      header: i18n.fixed("orgAccess.name"),
      cell: (member) => <MemberLink principal={member} name={nameOf(member)} />,
    },
    {
      id: "type",
      skeleton: "badge",
      header: i18n.fixed("orgAccess.assignees.type"),
      cell: (member) => <Badge>{i18n.fixed(`orgAccess.picker.${member.type}`)}</Badge>,
    },
  ];
}
