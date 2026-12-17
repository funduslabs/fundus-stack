import { createCollectionDocument, type OperationResult } from "@fundusstack/server";
import { toAssignedIdentifier } from "../../../services/toAssignedIdentifier.ts";
import { readHolderAssignments } from "../services/readHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListUserPermissionsRequest } from "../interfaces/ListUserPermissionsRequest.ts";

/**
 * `GET /organization/users/{id}/relationships/permissions`: the permissions given to a user (linkage, direct assignments only), paged.
 */
export async function listUserPermissionsHandler(
  context: RequestContext,
  input: ListUserPermissionsRequest,
): Promise<OperationResult> {
  const page = await readHolderAssignments(context, {
    holder: { type: "user", id: input.path.id },
    kind: "permission",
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
