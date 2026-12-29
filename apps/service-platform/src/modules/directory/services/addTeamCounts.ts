import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IAddTeamCountsArgs } from "../interfaces/IAddTeamCountsArgs.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import { countTeamMembers } from "../repositories/countTeamMembers.ts";
import { listSubteamsOfTeams } from "../repositories/listSubteamsOfTeams.ts";
import { listTeamLines } from "../repositories/listTeamLines.ts";
import { visibleTeamIdsOf } from "./visibleTeamIdsOf.ts";

/**
 * Completes teams with how many members, subteams, roles and permissions
 * they have. Subteams the caller may not see are not counted; roles and
 * permissions are absent without `platform.view_access`.
 *
 * @param context - The context of the request.
 * @param input - The teams, what the caller may see and the transaction.
 * @returns The teams, in the same order, or the error of a check.
 */
export async function addTeamCounts(
  context: IRequestContext,
  input: IAddTeamCountsArgs,
): Promise<IResult<ITeam[], IRequestError>> {
  const { transaction, teams } = input;
  const teamIds = teams.map((team) => team.id);
  const members = await countTeamMembers(transaction, { teamIds });
  const subteams = await listSubteamsOfTeams(transaction, { teamIds });
  const visible = await visibleTeamIdsOf(context, {
    teamIds: subteams.map((subteam) => subteam.id),
    visibility: input.visibility,
  });
  if (!visible.isOk) return visible;
  const lines = await listTeamLines(transaction, { teamIds });
  const access = await input.access.countTeamAccess(context, { transaction, lines });
  if (!access.isOk) return access;
  const seen = subteams.filter((subteam) => visible.value.has(subteam.id));
  return ok(
    teams.map((team) => ({
      ...team,
      counts: {
        members: members.get(team.id) ?? 0,
        subteams: seen.filter((subteam) => subteam.parentId === team.id).length,
        ...access.value.get(team.id),
      },
    })),
  );
}
