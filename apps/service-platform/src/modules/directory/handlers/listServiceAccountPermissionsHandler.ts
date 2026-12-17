import { createCollectionDocument, type OperationResult } from "@fundusstack/server";
import { toAssignedIdentifier } from "../../../services/toAssignedIdentifier.ts";
import { readHolderAssignments } from "../services/readHolderAssignments.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListServiceAccountPermissionsRequest } from "../interfaces/ListServiceAccountPermissionsRequest.ts";

/**
 * `GET /organization/service-accounts/{id}/relationships/permissions`: the permissions of a service account (linkage, direct assignments only), paged.
 */
export async function listServiceAccountPermissionsHandler(
  context: RequestContext,
  input: ListServiceAccountPermissionsRequest,
): Promise<OperationResult> {
  const page = await readHolderAssignments(context, {
    holder: { type: "service_account", id: input.path.id },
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
