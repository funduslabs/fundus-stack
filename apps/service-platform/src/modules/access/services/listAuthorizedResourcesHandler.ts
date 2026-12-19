import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import { type IResult, ok } from "@fundusstack/core";
import { listAuthorizedResourceIds } from "./listAuthorizedResourceIds.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListAuthorizedResourcesRequest } from "../interfaces/IListAuthorizedResourcesRequest.ts";

/**
 * `GET /authz/resources`: a page of the resources a subject has a
 * permission on. SpiceDB alone identifies them, so their id is its object
 * id (policy 08 § 8.7 (1)).
 */
export async function listAuthorizedResourcesHandler(
  context: IRequestContext,
  input: IListAuthorizedResourcesRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const consistency = input.headers["fundus-consistency"];
  const listed = await listAuthorizedResourceIds(context, {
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
          resource: { type: "resources", id, attributes: { resourceType: input.query["filter[type]"] } },
          fieldsets,
        }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
