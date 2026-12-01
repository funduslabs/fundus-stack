import { hasResourcePermission } from "../../../shared/authorization/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { Team } from "../interfaces/Team.ts";
import type { TeamInTransactionInput } from "../interfaces/TeamInTransactionInput.ts";
import { lockTeam } from "../repositories/lockTeam.ts";

/**
 * Loads and locks a team the principal may change (`team#manage`);
 * `undefined` when it is missing or denied, which both answer `404`.
 */
export async function loadManageableTeam(
  context: RequestContext,
  input: TeamInTransactionInput,
): Promise<Team | undefined> {
  const team = await lockTeam(input.transaction, { teamId: input.teamId });
  if (team === undefined) return undefined;
  const resource = { type: "team", id: team.id };
  return (await hasResourcePermission(context, { resource, permission: "manage" })) ? team : undefined;
}
