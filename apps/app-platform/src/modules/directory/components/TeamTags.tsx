import type { JSX } from "react";
import { useDirectoryText } from "../hooks/useDirectoryText.ts";
import type { ITeamItemProps } from "../interfaces/ITeamItemProps.ts";
import { SubteamEntries } from "./SubteamEntries.tsx";
import { TeamCountTag } from "./TeamCountTag.tsx";
import { TeamMemberEntries } from "./TeamMemberEntries.tsx";
import { TeamPermissionCount } from "./TeamPermissionCount.tsx";
import { TeamRoleEntries } from "./TeamRoleEntries.tsx";

/**
 * What a team in a list holds: its members and subteams and, for viewers who may see access, its roles and
 * permissions. Each tag opens a panel with the names; what a team has none of leaves no gap.
 *
 * @param props The team, as the list of teams reads it.
 * @returns The tags, on wide screens. Only they lie above the link that covers the row, not the space around them.
 */
export function TeamTags({ team }: Pick<ITeamItemProps, "team">): JSX.Element | null {
  const t = useDirectoryText();
  const { id: teamId, counts } = team;
  if (counts === undefined) return null;
  const { members, subteams, roles, permissions } = counts;
  return (
    <span className="hidden shrink-0 items-center gap-1.5 md:flex">
      <TeamCountTag navigationId="users" count={members} label={t("teamsMembersCount", { count: members })}>
        <TeamMemberEntries teamId={teamId} count={members} />
      </TeamCountTag>
      <TeamCountTag
        navigationId="teams"
        count={subteams}
        label={t("teamsSubteamsCount", { count: subteams })}
      >
        <SubteamEntries teamId={teamId} count={subteams} />
      </TeamCountTag>
      {roles !== undefined && (
        <TeamCountTag navigationId="roles" count={roles} label={t("teamsRolesCount", { count: roles })}>
          <TeamRoleEntries teamId={teamId} count={roles} />
        </TeamCountTag>
      )}
      {permissions !== undefined && <TeamPermissionCount teamId={teamId} count={permissions} />}
    </span>
  );
}
