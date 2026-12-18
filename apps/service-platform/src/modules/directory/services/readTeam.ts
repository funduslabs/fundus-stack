import { toHttpError } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Team } from "../interfaces/Team.ts";
import type { TeamIdInput } from "../interfaces/TeamIdInput.ts";
import { findTeamById } from "../repositories/findTeamById.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Reads one team of the organization. Needs `platform.view_directory`
 * (`403`); an unknown team or one of another organization is `404`.
 */
export async function readTeam(context: RequestContext, input: TeamIdInput): Promise<Team> {
  orThrowHttpError(await assertTenantPermission(context, { permission: "platform.view_directory" }));
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const team = await withTenantTransaction(context, {
    tenantId,
    work: (transaction) => findTeamById(transaction, input),
  });
  if (team === undefined) throw toHttpError(notFoundError("The team"));
  return team;
}
