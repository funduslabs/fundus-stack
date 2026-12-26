import { err, type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestError } from "@fundusstack/server-sdk/http";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { ITeam } from "../interfaces/ITeam.ts";
import type { ILoadManageableTeamArgs } from "../interfaces/ILoadManageableTeamArgs.ts";
import { lockTeam } from "../repositories/lockTeam.ts";

/**
 * Loads and locks a team for a change, which needs `platform.manage_teams`
 * (`403`); a team the organization does not have is `404`.
 *
 * @param context - The context of the request.
 * @param input - The transaction and the team.
 * @returns The locked team, or why it cannot be changed.
 */
export async function loadManageableTeam(
  context: IRequestContext,
  input: ILoadManageableTeamArgs,
): Promise<IResult<ITeam, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_teams" });
  if (!permitted.isOk) return permitted;
  const team = await lockTeam(input.transaction, { teamId: input.teamId });
  if (team === undefined) return err(notFoundError("The team"));
  return ok(team);
}
