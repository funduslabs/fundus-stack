import type { ListPage } from "../../../http/jsonApi/interfaces/ListPage.ts";
import { readListPage } from "../../../http/jsonApi/readListPage.ts";
import { withTenantTransaction } from "../../../shared/database/index.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import { requestTenantOf } from "../../../shared/requestTenantOf.ts";
import type { ListTeamMembersInput } from "../interfaces/ListTeamMembersInput.ts";
import type { TeamMember } from "../interfaces/TeamMember.ts";
import { teamMemberSortValueOf } from "../mappers/teamMemberSortValueOf.ts";
import { listTeamMemberRows } from "../repositories/listTeamMemberRows.ts";
import { readTeam } from "./readTeam.ts";

/**
 * Lists the direct members of a team the principal may see
 * (`team#view`, else `404`), paged in the order of their kind and id.
 */
export async function listTeamMembers(
  context: RequestContext,
  input: ListTeamMembersInput,
): Promise<ListPage<TeamMember>> {
  const tenantId = requestTenantOf(context).id;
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
