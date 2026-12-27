import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListSubjectResourcesRequest } from "../interfaces/IListSubjectResourcesRequest.ts";
import { listSubjectResourceIds } from "./listSubjectResourceIds.ts";

/**
 * `GET /authz/subject-resources`: a page of the resources the subject of
 * `filter[subject]` has a permission on. SpiceDB alone identifies them, so
 * their id is its object id (policy 08 § 8.7 (1)).
 *
 * @param context - The request, whose tenant is searched and whose URL the page links use.
 * @param input - The validated request: subject, type, permission, cursor, fieldsets and `Fundus-Consistency`.
 * @returns The `200` answer with the page, or why it could not be read.
 */
export async function listSubjectResourcesHandler(
  context: IRequestContext,
  input: IListSubjectResourcesRequest,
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
