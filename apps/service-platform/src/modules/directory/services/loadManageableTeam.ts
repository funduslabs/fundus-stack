import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { Team } from "../interfaces/Team.ts";
import type { TeamInTransactionInput } from "../interfaces/TeamInTransactionInput.ts";
import { lockTeam } from "../repositories/lockTeam.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Loads and locks a team for a change, which needs `platform.manage_teams`
 * (`403`); `undefined` when the organization has no such team (`404`).
 */
export async function loadManageableTeam(
  context: RequestContext,
  input: TeamInTransactionInput,
): Promise<Team | undefined> {
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.manage_teams" }));
  return lockTeam(input.transaction, { teamId: input.teamId });
}
