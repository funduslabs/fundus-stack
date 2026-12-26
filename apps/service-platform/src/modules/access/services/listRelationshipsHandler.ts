import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import { toRelationshipResource } from "./toRelationshipResource.ts";
import { listTenantRelationships } from "./listTenantRelationships.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListRelationshipsRequest } from "../interfaces/IListRelationshipsRequest.ts";

/**
 * `GET /authz/relationships`: a page of the relationships of the organization.
 *
 * @param context - The request, whose tenant is read and whose URL the page links use.
 * @param input - The validated request: filters, cursor, page size, fieldsets and `Fundus-Consistency`.
 * @returns The `200` answer with the page, or why it could not be read.
 */
export async function listRelationshipsHandler(
  context: IRequestContext,
  input: IListRelationshipsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const consistency = input.headers["fundus-consistency"];
  const listed = await listTenantRelationships(context, {
    query: input.query,
    ...(consistency === undefined ? {} : { consistency }),
  });
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((relationship) =>
        applySparseFieldsets({ resource: toRelationshipResource(relationship), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
