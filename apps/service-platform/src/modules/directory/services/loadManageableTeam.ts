import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { Team } from "../interfaces/Team.ts";
import type { TeamInTransactionInput } from "../interfaces/TeamInTransactionInput.ts";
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
  context: RequestContext,
  input: TeamInTransactionInput,
): Promise<IResult<Team, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.manage_teams" });
  if (!permitted.isOk) return permitted;
  const team = await lockTeam(input.transaction, { teamId: input.teamId });
  if (team === undefined) return err(notFoundError("The team"));
  return ok(team);
}
