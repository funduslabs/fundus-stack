import { type IResult, ok } from "@fundusstack/platform-sdk/core";
import {
  applySparseFieldsets,
  createCollectionDocument,
  parseFieldsets,
  type IOperationResult,
  type IRequestError,
} from "@fundusstack/server-sdk/http";
import type { IRequestContext } from "../../../interfaces/IRequestContext.ts";
import type { IListDemoTenantsInput } from "../interfaces/IListDemoTenantsInput.ts";
import { listTenants } from "./listTenants.ts";
import { toDemoTenantResource } from "./toDemoTenantResource.ts";

/**
 * `GET /demo-tenants`: a page of the demos, oldest first (the service that
 * manages the demos). It lists no other tenant, whatever the filters say.
 *
 * @param context - The request context.
 * @param query - The query of the request.
 * @returns The response, or why the query is invalid.
 */
export async function listDemoTenantsHandler(
  context: IRequestContext,
  query: IListDemoTenantsInput,
): Promise<IResult<IOperationResult, IRequestError>> {
  const listed = await listTenants(context, { ...query, "filter[isDemo]": true });
  if (!listed.isOk) return listed;
  const page = listed.value;
  const fieldsets = parseFieldsets(query);
  return ok({
    status: 200,
    document: createCollectionDocument({
      resources: page.rows.map((tenant) =>
        applySparseFieldsets({ resource: toDemoTenantResource(tenant), fieldsets }),
      ),
      url: context.url,
      ...(page.nextCursor === undefined ? {} : { nextCursor: page.nextCursor }),
      ...(page.previousCursor === undefined ? {} : { previousCursor: page.previousCursor }),
    }),
  });
}
