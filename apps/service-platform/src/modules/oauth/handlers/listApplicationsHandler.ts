import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { toApplicationResource } from "../mappers/toApplicationResource.ts";
import { listApplications } from "../services/listApplications.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListApplicationsRequest } from "../interfaces/ListApplicationsRequest.ts";

/**
 * `GET /organization/applications`: a page of the organization's applications.
 */
export async function listApplicationsHandler(
  context: RequestContext,
  input: ListApplicationsRequest,
): Promise<OperationResult> {
  const page = await listApplications(context, input.query);
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((application) =>
        applySparseFieldsets({ resource: toApplicationResource(context, application), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
