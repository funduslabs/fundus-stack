import { type IResult, ok } from "@fundusstack/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server";
import { toTenantResource } from "./toTenantResource.ts";
import { listTenants } from "./listTenants.ts";
import type { RequestContext } from "../../../interfaces/RequestContext.ts";
import type { ListTenantsRequest } from "../interfaces/ListTenantsRequest.ts";

/**
 * `GET /tenants`: a page of tenants (operators).
 *
 * @param context - The request context.
 * @param input - The query of the request.
 * @returns The response, or why the query is invalid.
 */
export async function listTenantsHandler(
  context: RequestContext,
  input: ListTenantsRequest,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listTenants(context, input.query);
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(input.query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((tenant) =>
        applySparseFieldsets({ resource: toTenantResource(tenant), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
