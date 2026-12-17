import type { TeamMember } from "@fundusstack/platform-sdk";
import { Badge, type IDataTableColumn } from "@fundusstack/ui";
import { useHost } from "../../../hooks/useHost.ts";
import { useWriteErrorToast } from "../../../hooks/useWriteErrorToast.ts";
import { PrincipalLink } from "../../../components/PrincipalLink.tsx";
import type { IUseTeamMemberColumnsArgs } from "../interfaces/IUseTeamMemberColumnsArgs.ts";
import { RemoveTeamMemberButton } from "../components/RemoveTeamMemberButton.tsx";
import { useRemoveTeamMember } from "./useRemoveTeamMember.ts";

/**
 * The columns of a team's members: name, kind and, for whoever may, removing.
 *
 * @param args The team, whether the viewer may remove members, and their names.
 * @returns The columns.
 */
export function useTeamMemberColumns({
  team,
  canManage,
  nameOf,
}: IUseTeamMemberColumnsArgs): IDataTableColumn<TeamMember>[] {
  const { i18n } = useHost();
  const remove = useRemoveTeamMember(nameOf);
  const onError = useWriteErrorToast();
  function handleRemove(member: TeamMember): void {
    remove.mutate({ teamId: team.id, members: [member] }, { onError });
  }
  const columns: IDataTableColumn<TeamMember>[] = [
    {
      id: "name",
      header: i18n.t("orgAccess.name"),
      cell: (member) => <PrincipalLink principal={member} name={nameOf(member)} />,
    },
    {
      id: "type",
      header: i18n.t("orgAccess.assignees.type"),
      cell: (member) => <Badge>{i18n.t(`orgAccess.picker.${member.type}`)}</Badge>,
    },
  ];
  if (!canManage) return columns;
  const removeColumn = {
    id: "actions",
    header: <span className="sr-only">{i18n.t("orgAccess.actions")}</span>,
    align: "end",
    cell: (member) => (
      <RemoveTeamMemberButton
        member={member}
        name={nameOf(member)}
        isRemoving={remove.isPending}
        onRemove={handleRemove}
      />
    ),
  } satisfies IDataTableColumn<TeamMember>;
  return [...columns, removeColumn];
}
