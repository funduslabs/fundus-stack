import { assertTenantPermission } from "../../../shared/authorization/assertTenantPermission.ts";
import { notFoundError } from "../../../shared/authorization/notFoundError.ts";
import { withTenantTransaction } from "../../../shared/database/withTenantTransaction.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Team } from "../interfaces/Team.ts";
import type { TeamIdInput } from "../interfaces/TeamIdInput.ts";
import { findTeamById } from "../repositories/findTeamById.ts";

/**
 * Reads one team of the organization. Needs `platform.view_directory`
 * (`403`); an unknown team or one of another organization is `404`.
 */
export async function readTeam(context: RequestContext, input: TeamIdInput): Promise<Team> {
  await assertTenantPermission(context, { permission: "platform.view_directory" });
  const tenantId = requestTenantOf(context).id;
  const team = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findTeamById(transaction, input),
  });
  if (team === undefined) throw notFoundError("The team");
  return team;
}
