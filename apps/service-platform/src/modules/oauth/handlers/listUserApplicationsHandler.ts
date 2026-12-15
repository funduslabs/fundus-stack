import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toAuthorizedApplicationResource } from "../mappers/toAuthorizedApplicationResource.ts";
import { listUserApplications } from "../services/listUserApplications.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListUserApplicationsRequest } from "../interfaces/ListUserApplicationsRequest.ts";

/**
 * `GET /organization/users/{id}/applications`: a page of the applications
 * the user has authorised.
 */
export async function listUserApplicationsHandler(
  context: RequestContext,
  input: ListUserApplicationsRequest,
): Promise<OperationResult> {
  const page = await listUserApplications(context, { userId: input.path.id, query: input.query });
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((authorized) =>
        applySparseFieldsets({ resource: toAuthorizedApplicationResource(context, authorized), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
