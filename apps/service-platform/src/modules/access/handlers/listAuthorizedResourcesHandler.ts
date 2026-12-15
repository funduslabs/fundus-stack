import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type OperationResult,
} from "@fundusstack/server";
import { listAuthorizedResourceIds } from "../services/listAuthorizedResourceIds.ts";
import type { RequestContext } from "../../../shared/interfaces/RequestContext.ts";
import type { ListAuthorizedResourcesRequest } from "../interfaces/ListAuthorizedResourcesRequest.ts";

/**
 * `GET /authz/resources`: a page of the resources a subject has a
 * permission on. SpiceDB alone identifies them, so their id is its object
 * id (policy 08 § 8.7 (1)).
 */
export async function listAuthorizedResourcesHandler(
  context: RequestContext,
  input: ListAuthorizedResourcesRequest,
): Promise<OperationResult> {
  const consistency = input.headers["fundus-consistency"];
  const page = await listAuthorizedResourceIds(context, {
    query: input.query,
    ...(consistency === undefined ? {} : { consistency }),
  });
  const fieldsets = parseFieldsets(input.query);
  return {
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((id) =>
        applySparseFieldsets({
          resource: { type: "resources", id, attributes: { resourceType: input.query["filter[type]"] } },
          fieldsets,
        }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  };
}
