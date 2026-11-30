import type { OperationHandler } from "../../../http/dispatcher/interfaces/OperationHandler.ts";
import { createCollectionDocument } from "../../../http/jsonApi/createCollectionDocument.ts";
import { toTeamMemberIdentifier } from "../mappers/toTeamMemberIdentifier.ts";
import { listTeamMembers } from "../services/listTeamMembers.ts";

/**
 * `GET /organization/teams/{id}/relationships/members`: a page of the
 * team's members as resource identifiers (linkage).
 */
export const listTeamMembersHandler: OperationHandler<"listTeamMembers"> = async (context, input) => {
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
};
