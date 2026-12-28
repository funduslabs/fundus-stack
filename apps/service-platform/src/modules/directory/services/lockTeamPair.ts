import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { ILockTeamPairArgs } from "../interfaces/ILockTeamPairArgs.ts";
import { lockTeam } from "../repositories/lockTeam.ts";

/**
 * Locks a team and the one its members move to, which needs `platform.manage_teams` (`403`). The locks are
 * taken in the order of the ids, so two moves in opposite directions wait for each other. A missing
 * team is `404`, a target that is missing or the team itself `422`.
 *
 * @param context - The context of the request.
 * @param input - The transaction and the two teams.
 * @returns Nothing, or why members cannot move between them.
 */
export async function lockTeamPair(
  context: IRequestContext,
  input: ILockTeamPairArgs,
): Promise<IResult<void, IRequestError>> {
  const { transaction, teamId, targetId } = input;
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_teams" });
  if (!permitted.isOk) return permitted;
  const found = new Set<string>();
  for (const id of [teamId, targetId].toSorted()) {
    const team = await lockTeam(transaction, { teamId: id });
    if (team !== undefined) found.add(team.id);
  }
  if (!found.has(teamId)) return err(notFoundError("The team"));
  if (teamId !== targetId && found.has(targetId)) return ok(undefined);
  return err({
    code: "validation_failed",
    detail: teamId === targetId ? "The members are already in this team." : "The team does not exist.",
    source: { pointer: "/data/relationships/target/data" },
  });
}
