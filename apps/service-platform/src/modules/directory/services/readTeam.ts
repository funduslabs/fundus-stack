import { hasResourcePermission, notFoundError } from "../../../shared/authorization/index.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { Team } from "../interfaces/Team.ts";
import type { TeamIdInput } from "../interfaces/TeamIdInput.ts";
import { findTeamById } from "../repositories/findTeamById.ts";

/**
 * Reads one team of the organization: loaded with the tenant filter, then
 * checked (`team#view`); a missing or denied team is `404`.
 */
export async function readTeam(context: RequestContext, input: TeamIdInput): Promise<Team> {
  const tenantId = requestTenantOf(context).id;
  const team = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findTeamById(transaction, input),
  });
  const visible =
    team !== undefined &&
    (await hasResourcePermission(context, { resource: { type: "team", id: team.id }, permission: "view" }));
  if (!visible) throw notFoundError("The team");
  return team;
}
