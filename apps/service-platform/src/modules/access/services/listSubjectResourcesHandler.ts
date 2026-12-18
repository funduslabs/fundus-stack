import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import { type IResult, ok } from "@fundusstack/core";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListSubjectResourcesRequest } from "../interfaces/ListSubjectResourcesRequest.ts";
import { listSubjectResourceIds } from "./listSubjectResourceIds.ts";

/**
 * `GET /authz/subject-resources`: a page of the resources the subject of
 * `filter[subject]` has a permission on. SpiceDB alone identifies them, so
 * their id is its object id (policy 08 § 8.7 (1)).
 */
export async function listSubjectResourcesHandler(
  context: RequestContext,
  input: ListSubjectResourcesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const consistency = input.headers["fundus-consistency"];
  const listed = await listSubjectResourceIds(context, {
    query: input.query,
    ...(consistency === undefined ? {} : { consistency }),
  });
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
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
  });
}
