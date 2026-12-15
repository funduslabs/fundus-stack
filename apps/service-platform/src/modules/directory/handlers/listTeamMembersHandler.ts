import { createCollectionDocument, type OperationResult } from "@fundusstack/server";
import { toTeamMemberIdentifier } from "../mappers/toTeamMemberIdentifier.ts";
import { listTeamMembers } from "../services/listTeamMembers.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListTeamMembersRequest } from "../interfaces/ListTeamMembersRequest.ts";

/**
 * `GET /organization/teams/{id}/relationships/members`: a page of the
 * team's members as resource identifiers (linkage).
 */
export async function listTeamMembersHandler(
  context: RequestContext,
  input: ListTeamMembersRequest,
): Promise<OperationResult> {
  const page = await listTeamMembers(context, { teamId: input.path.id, query: input.query });
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((member) => toTeamMemberIdentifier(member)),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
