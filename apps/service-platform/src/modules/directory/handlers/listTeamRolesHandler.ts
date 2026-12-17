import { createCollectionDocument, type OperationResult } from "@fundusstack/server";
import { toAssignedIdentifier } from "../../../services/toAssignedIdentifier.ts";
import { readHolderAssignments } from "../services/readHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListTeamRolesRequest } from "../interfaces/ListTeamRolesRequest.ts";

/**
 * `GET /organization/teams/{id}/relationships/roles`: the roles of a team (linkage, direct assignments only), paged.
 */
export async function listTeamRolesHandler(
  context: RequestContext,
  input: ListTeamRolesRequest,
): Promise<OperationResult> {
  const page = await readHolderAssignments(context, {
    holder: { type: "team", id: input.path.id },
    kind: "role",
    query: input.query,
  });
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((assignment) => toAssignedIdentifier(assignment)),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
