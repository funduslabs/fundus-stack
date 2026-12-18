import { type IResult, ok } from "@fundusstack/core";
import { createCollectionDocument, type IOperationResult, type IRequestError } from "@fundusstack/server";
import { toAssignedIdentifier } from "../../../services/toAssignedIdentifier.ts";
import { readHolderAssignments } from "./readHolderAssignments.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListUserRolesRequest } from "../interfaces/ListUserRolesRequest.ts";

/**
 * `GET /organization/users/{id}/relationships/roles`: the roles of a user (linkage, direct assignments only), paged.
 */
export async function listUserRolesHandler(
  context: RequestContext,
  input: ListUserRolesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const page = await readHolderAssignments(context, {
    holder: { type: "user", id: input.path.id },
    kind: "role",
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
