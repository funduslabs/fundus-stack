import { type IResult, ok } from "@fundusstack/core";
import { createCollectionDocument, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toAssignedIdentifier } from "../../../services/toAssignedIdentifier.ts";
import { readHolderAssignments } from "./readHolderAssignments.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListTeamPermissionsRequest } from "../interfaces/ListTeamPermissionsRequest.ts";

/**
 * `GET /organization/teams/{id}/relationships/permissions`: the permissions given to a team (linkage, direct assignments only), paged.
 */
export async function listTeamPermissionsHandler(
  context: RequestContext,
  input: ListTeamPermissionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const page = await readHolderAssignments(context, {
    holder: { type: "team", id: input.path.id },
    kind: "permission",
    query: input.query,
  });
  if (!page.isOk) return page;
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.value.rows.map((assignment) => toAssignedIdentifier(assignment)),
      url: context.url,
      ...(page.value.nextCursor === undefined ? {} : { nextCursor: page.value.nextCursor }),
      ...(page.value.previousCursor === undefined ? {} : { previousCursor: page.value.previousCursor }),
    }),
  });
}
