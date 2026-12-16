import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListSubjectResourcesRequest } from "../interfaces/ListSubjectResourcesRequest.ts";
import { listSubjectResourceIds } from "../services/listSubjectResourceIds.ts";

/**
 * `GET /authz/subject-resources`: a page of the resources the subject of
 * `filter[subject]` has a permission on. SpiceDB alone identifies them, so
 * their id is its object id (policy 08 § 8.7 (1)).
 */
export async function listSubjectResourcesHandler(
  context: RequestContext,
  input: ListSubjectResourcesRequest,
): Promise<OperationResult> {
  const consistency = input.headers["fundus-consistency"];
  const page = await listSubjectResourceIds(context, {
    query: input.query,
    ...(consistency === undefined ? {} : { consistency }),
  });
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((id) =>
        applySparseFieldsets({
          resource: {
            type: "subject-resources",
            id,
            attributes: { resourceType: input.query["filter[type]"] },
          },
          fieldsets,
        }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
