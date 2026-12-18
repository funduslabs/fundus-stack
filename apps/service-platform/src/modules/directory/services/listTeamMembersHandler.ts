import { type IResult, ok } from "@fundusstack/core";
import { createCollectionDocument, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toTeamMemberIdentifier } from "./toTeamMemberIdentifier.ts";
import { listTeamMembers } from "./listTeamMembers.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListTeamMembersRequest } from "../interfaces/ListTeamMembersRequest.ts";

/**
 * `GET /organization/teams/{id}/relationships/members`: a page of the
 * team's members as resource identifiers (linkage).
 */
export async function listTeamMembersHandler(
  context: RequestContext,
  input: ListTeamMembersRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const page = await listTeamMembers(context, { teamId: input.path.id, query: input.query });
  if (!page.isOk) return page;
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.value.rows.map((member) => toTeamMemberIdentifier(member)),
      url: context.url,
      ...(page.value.nextCursor === undefined ? {} : { nextCursor: page.value.nextCursor }),
      ...(page.value.previousCursor === undefined ? {} : { previousCursor: page.value.previousCursor }),
    }),
  });
}
