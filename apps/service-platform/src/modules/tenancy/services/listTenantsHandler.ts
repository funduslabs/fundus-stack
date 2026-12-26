import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import { toTenantResource } from "./toTenantResource.ts";
import { listTenants } from "./listTenants.ts";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListTenantsRequest } from "../interfaces/IListTenantsRequest.ts";

/**
 * `GET /tenants`: a page of tenants (operators).
 *
 * @param context - The request context.
 * @param input - The query of the request.
 * @returns The response, or why the query is invalid.
 */
export async function listTenantsHandler(
  context: IRequestContext,
  input: IListTenantsRequest,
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
