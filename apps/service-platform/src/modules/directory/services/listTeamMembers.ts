import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { type IListPage, readListPage, type IRequestError } from "@fundusstack/server-sdk/http";
import { runTenantTransaction } from "../../../repositories/runTenantTransaction.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import { requestTenantOf } from "../../../services/requestTenantOf.ts";
import type { IListTeamMembersArgs } from "../interfaces/IListTeamMembersArgs.ts";
import type { IListedTeamMember } from "../interfaces/IListedTeamMember.ts";
import { addMemberAccess } from "./addMemberAccess.ts";
import { teamMemberSortValueOf } from "./teamMemberSortValueOf.ts";
import { listTeamMemberRows } from "../repositories/listTeamMemberRows.ts";
import { readTeam } from "./readTeam.ts";

/**
 * Lists the direct members of a team, as `readTeam` finds it, paged in the order of their kind and id;
 * each with what it is given (`addMemberAccess`).
 *
 * @param context - The context of the request.
 * @param input - The team, the validated query and the operations of access.
 * @returns The page, or why it cannot be read.
 */
export async function listTeamMembers(
  context: IRequestContext,
  input: IListTeamMembersArgs,
): Promise<IResult<IListPage<IListedTeamMember>, IRequestError>> {
  const tenant = requestTenantOf(context);
  if (!tenant.isOk) return tenant;
  const team = await readTeam(context, { teamId: input.teamId });
  if (!team.isOk) return team;
  const teamId = team.value.id;
  return runTenantTransaction(context, {
    tenantId: tenant.value.id,
    work: async (transaction): Promise<IResult<IListPage<IListedTeamMember>, IRequestError>> => {
      const page = await readListPage({
        query: input.query,
        sortable: [],
        defaultSort: [],
        timestampFields: [],
        readRows: (request) => listTeamMemberRows(transaction, { ...request, teamId }),
        valueOf: teamMemberSortValueOf,
      });
      if (!page.isOk) return page;
      const members = await addMemberAccess(context, {
        transaction,
        members: page.value.rows,
        access: input.access,
      });
      return members.isOk ? ok({ ...page.value, rows: members.value }) : members;
    },
  });
}
