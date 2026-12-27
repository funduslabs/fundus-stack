import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { listAuthorizedResourceIds } from "./listAuthorizedResourceIds.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListAuthorizedResourcesRequest } from "../interfaces/IListAuthorizedResourcesRequest.ts";

/**
 * `GET /authz/resources`: a page of the resources a subject has a
 * permission on. SpiceDB alone identifies them, so their id is its object
 * id (policy 08 § 8.7 (1)).
 *
 * @param context - The request, whose tenant and caller the lookup runs for and whose URL the page links use.
 * @param input - The validated request: type, permission, cursor, fieldsets and `Fundus-Consistency`.
 * @returns The `200` answer with the page, or why it could not be read.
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
