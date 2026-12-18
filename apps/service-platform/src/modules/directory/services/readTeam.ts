import { err, type IResult, ok } from "@fundusstack/core";
import type { IRequestError } from "@fundusstack/server";
import { assertTenantPermission } from "../../../services/assertTenantPermission.ts";
import { notFoundError } from "../../../errors/notFoundError.ts";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { Team } from "../interfaces/Team.ts";
import type { TeamIdInput } from "../interfaces/TeamIdInput.ts";
import { findTeamById } from "../repositories/findTeamById.ts";

/**
 * Reads one team of the organization. Needs `platform.view_directory`
 * (`403`); an unknown team or one of another organization is `404`.
 *
 * @param context - The context of the request.
 * @param input - The team.
 * @returns The team, or why it cannot be read.
 */
export async function readTeam(
  context: RequestContext,
  input: TeamIdInput,
): Promise<IResult<Team, IRequestError>> {
  const permitted = await assertTenantPermission(context, { permission: "platform.view_directory" });
  if (!permitted.isOk) return permitted;
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction) => {
      const team = await findTeamById(transaction, input);
      return team === undefined ? err(notFoundError("The team")) : ok(team);
    },
  });
}
