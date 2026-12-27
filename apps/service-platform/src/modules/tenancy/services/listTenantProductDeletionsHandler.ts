import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListTenantProductDeletionsRequest } from "../interfaces/IListTenantProductDeletionsRequest.ts";
import { listTenantProductDeletions } from "./listTenantProductDeletions.ts";
import { toTenantProductDeletionResource } from "./toTenantProductDeletionResource.ts";

/**
 * `GET /tenant-product-deletions`: a page of the disabled products of every
 * tenant whose data waits to be deleted (operators).
 *
 * @param context - The request context.
 * @param input - The query of the request.
 * @returns The response, or why the query is invalid.
 */
export async function listTenantProductDeletionsHandler(
  context: IRequestContext,
  input: IListTenantProductDeletionsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listTenantProductDeletions(input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((pending) =>
        applySparseFieldsets({ resource: toTenantProductDeletionResource(pending), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
