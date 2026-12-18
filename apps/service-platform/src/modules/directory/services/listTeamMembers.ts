import type { IResult } from "@fundusstack/core";
import { type IListPage, readListPage, type IRequestError } from "@fundusstack/server";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ListTeamMembersInput } from "../interfaces/ListTeamMembersInput.ts";
import type { TeamMember } from "../interfaces/TeamMember.ts";
import { teamMemberSortValueOf } from "./teamMemberSortValueOf.ts";
import { listTeamMemberRows } from "../repositories/listTeamMemberRows.ts";
import { readTeam } from "./readTeam.ts";

/**
 * Lists the direct members of a team, as `readTeam` finds it, paged in the order of their kind and id.
 *
 * @param context - The context of the request.
 * @param input - The team and the validated query.
 * @returns The page, or why it cannot be read.
 */
export async function listTeamMembers(
  context: RequestContext,
  input: ListTeamMembersInput,
): Promise<IResult<IListPage<TeamMember>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const team = await readTeam(context, { teamId: input.teamId });
  if (!team.isOk) return team;
  const teamId = team.value.id;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: (transaction) =>
      readListPage({
        query: input.query,
        sortable: [],
        defaultSort: [],
        timestampFields: [],
        readRows: (request) => listTeamMemberRows(transaction, { ...request, teamId }),
        valueOf: teamMemberSortValueOf,
      }),
  });
}
