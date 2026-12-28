import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  createCollectionDocument,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toTeamMemberIdentifier } from "./toTeamMemberIdentifier.ts";
import { listTeamMembers } from "./listTeamMembers.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListTeamMembersRequest } from "../interfaces/IListTeamMembersRequest.ts";

/**
 * `GET /organization/teams/{id}/relationships/members`: a page of the
 * team's members as resource identifiers (linkage), each with its access in `meta`.
 *
 * @param context - The request, with the caller, its tenant and the URL the page links build on.
 * @param input - The id of the team the page parameters and the operations of access.
 * @returns The `200` answer with the page, or why it cannot be read.
 */
export async function listTeamMembersHandler(
  context: IRequestContext,
  input: IListTeamMembersRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const page = await listTeamMembers(context, {
    teamId: input.path.id,
    query: input.query,
    access: input.access,
  });
  if (!page.isOk) return page;
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.value.rows.map((member) => ({
        ...toTeamMemberIdentifier(member),
        ...(member.access === undefined ? {} : { meta: { access: member.access } }),
      })),
      url: context.url,
      ...(page.value.nextCursor === undefined ? {} : { nextCursor: page.value.nextCursor }),
      ...(page.value.previousCursor === undefined ? {} : { previousCursor: page.value.previousCursor }),
    }),
  });
}
