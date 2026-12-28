import { useTeamMembers } from "@fundusstack/platform-sdk/react";
import type { IPrincipalReference } from "@fundusstack/module-sdk/components";
import type { JSX } from "react";
import { InlineReadError } from "../../../components/InlineReadError.tsx";
import { PLATFORM_PERMISSIONS } from "../../../constants/PLATFORM_PERMISSIONS.ts";
import { useHolds } from "../../../hooks/useHolds.ts";
import { useRowDialog } from "../../../hooks/useRowDialog.ts";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import { useTeamMemberLabels } from "../hooks/useTeamMemberLabels.ts";
import { useTeamMemberRowActions } from "../hooks/useTeamMemberRowActions.tsx";
import type { ITeamMemberMove } from "../interfaces/ITeamMemberMove.ts";
import type { ITeamMemberRowsProps } from "../interfaces/ITeamMemberRowsProps.ts";
import { MoreTeamMembers } from "./MoreTeamMembers.tsx";
import { MoveTeamMemberDialog } from "./MoveTeamMemberDialog.tsx";
import { TeamMemberRow } from "./TeamMemberRow.tsx";
import { TeamRowsSkeleton } from "./TeamRowsSkeleton.tsx";

/**
 * The direct members of a team as rows of the tree, read when the team is opened.
 *
 * @param props The team and the search to mark.
 * @returns The members, or their loading or read error.
 */
export function TeamMemberRows({ team, search }: ITeamMemberRowsProps): JSX.Element {
  const t = useDirectoryText();
  const source = { id: team.id, name: team.name ?? team.id };
  const members = useTeamMembers(team.id);
  const rows = members.data?.pages.flatMap((page) => page.items) ?? [];
  const labelOf = useTeamMemberLabels(rows);
  const nameOf = (member: IPrincipalReference): string => labelOf(member).name;
  const canManage = useHolds(PLATFORM_PERMISSIONS.manageTeams);
  const dialog = useRowDialog<ITeamMemberMove>();
  const actionsOf = useTeamMemberRowActions({ team: source, canManage, nameOf, onMove: dialog.choose });
  if (members.isError)
    return <InlineReadError error={members.error} onRetry={() => void members.refetch()} />;
  if (members.isPending) return <TeamRowsSkeleton kind="members" count={team.counts?.members} />;
  return (
    <>
      <ul aria-label={t("teamsMembersOf", { name: source.name })} className="flex flex-col gap-1">
        {rows.map((member) => (
          <li key={member.id}>
            <TeamMemberRow
              member={member}
              team={source}
              {...labelOf(member)}
              search={search}
              actions={actionsOf?.(member) ?? []}
            />
          </li>
        ))}
      </ul>
      <MoreTeamMembers members={members} className="self-start" />
      {dialog.choice !== undefined && (
        <MoveTeamMemberDialog key={dialog.id} move={dialog.choice} {...dialog.state} />
      )}
    </>
  );
}
