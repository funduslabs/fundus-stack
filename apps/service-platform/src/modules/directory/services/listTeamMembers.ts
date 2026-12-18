import { readListPage } from "../../../services/readListPage.ts";
import type { ListPage } from "@fundusstack/server";
import { withTenantTransaction } from "../../../repositories/withTenantTransaction.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { ListTeamMembersInput } from "../interfaces/ListTeamMembersInput.ts";
import type { TeamMember } from "../interfaces/TeamMember.ts";
import { teamMemberSortValueOf } from "./teamMemberSortValueOf.ts";
import { listTeamMemberRows } from "../repositories/listTeamMemberRows.ts";
import { readTeam } from "./readTeam.ts";
import { orThrowHttpError } from "../../../services/orThrowHttpError.ts";

/**
 * Lists the direct members of a team, as `readTeam` finds it, paged in the order of their kind and id.
 */
export async function listTeamMembers(
  context: RequestContext,
  input: ListTeamMembersInput,
): Promise<ListPage<TeamMember>> {
  const tenantId = orThrowHttpError(requestTenantOf(context)).id;
  const team = await readTeam(context, { teamId: input.teamId });
  return withTenantTransaction(context, {
    tenantId,
    work: (transaction) =>
      readListPage({
        query: input.query,
        sortable: [],
        defaultSort: [],
        timestampFields: [],
        readRows: (request) => listTeamMemberRows(transaction, { ...request, teamId: team.id }),
        valueOf: teamMemberSortValueOf,
      }),
  });
}
