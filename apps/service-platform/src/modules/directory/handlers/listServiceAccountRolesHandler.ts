import { createCollectionDocument, type OperationResult } from "@fundusstack/server";
import { toAssignedIdentifier } from "../../../services/toAssignedIdentifier.ts";
import { readHolderAssignments } from "../services/readHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListServiceAccountRolesRequest } from "../interfaces/ListServiceAccountRolesRequest.ts";

/**
 * `GET /organization/service-accounts/{id}/relationships/roles`: the roles of a service account (linkage, direct assignments only), paged.
 */
export async function listServiceAccountRolesHandler(
  context: RequestContext,
  input: ListServiceAccountRolesRequest,
): Promise<OperationResult> {
  const page = await readHolderAssignments(context, {
    holder: { type: "service_account", id: input.path.id },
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
